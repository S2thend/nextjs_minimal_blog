const endpoint = 'https://aihorde.net/api/v2'
export type Limits = { context: number; output: number }
export class ContextLimitError extends Error {}

function deadline(parent: AbortSignal, ms: number) {
  parent.throwIfAborted()
  const controller = new AbortController()
  const cancel = () => controller.abort(parent.reason)
  parent.addEventListener('abort', cancel, { once: true })
  const timer = setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), ms)
  return { signal: controller.signal, dispose() {
    clearTimeout(timer)
    parent.removeEventListener('abort', cancel)
  } }
}

export async function getLimits(signal: AbortSignal): Promise<Limits> {
  // The native queue matches workers against the requested context and output sizes.
  const lookup = deadline(signal, 5000)
  try {
    const response = await fetch(endpoint + '/workers?type=text', {
      signal: lookup.signal,
    })
    if (!response.ok) throw new Error()
    const workers: { max_context_length: number; max_length: number; maintenance_mode?: boolean }[] = await response.json()
    const available = workers.filter(w => !w.maintenance_mode && w.max_context_length >= 1024 && w.max_length >= 128)
    const best = available.sort((a, b) => Math.min(4096, b.max_context_length) - Math.min(4096, a.max_context_length)
      || Math.min(384, b.max_length) - Math.min(384, a.max_length))[0]
    if (best) return { context: Math.min(best.max_context_length, 4096), output: Math.min(best.max_length, 384) }
  } catch { signal.throwIfAborted() } finally { lookup.dispose() }
  return { context: 2048, output: 160 }
}

function wait(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const cancel = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve() }, 2500)
    signal.addEventListener('abort', cancel, { once: true })
  })
}

export async function generate(prompt: string, limits: Limits, signal: AbortSignal, status: (message: string) => void) {
  const task = deadline(signal, 180000)
  const lifetime = task.signal
  let job: string | undefined
  let done = false
  try {
    lifetime.throwIfAborted()
    // A cancelled submission may already be queued. Read its ID before cancelling the remote job.
    const response = await fetch(endpoint + '/generate/text/async', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', apikey: '0000000000' },
      body: JSON.stringify({ prompt, params: { n: 1, max_context_length: limits.context, max_length: limits.output, temperature: 0.5, stop_sequence: ['\n### Question:', '\n### User:'] } }),
    })
    if (!response.ok) {
      const detail = await response.text()
      if ((response.status === 400 || response.status === 413) && /context|too long|tokens|length/i.test(detail)) throw new ContextLimitError()
      if (response.status === 429) throw new Error('AI Horde is busy. Please try again later.')
      throw new Error('AI Horde could not accept the request (' + response.status + ').')
    }
    const submitted = await response.json()
    if (typeof submitted.id !== 'string' || !submitted.id) throw new Error('AI Horde returned no job ID.')
    job = endpoint + '/generate/text/status/' + encodeURIComponent(submitted.id)
    lifetime.throwIfAborted()
    status('Queued…')
    while (true) {
      await wait(lifetime)
      const poll = await fetch(job, { cache: 'no-store', signal: lifetime })
      if (!poll.ok) throw new Error('Could not read the AI Horde queue. Please try again.')
      const result = await poll.json()
      if (result.faulted) throw new Error('The worker could not finish. Please try again.')
      if (result.done) {
        done = true
        const answer = result.generations?.[0]?.text?.trim()
        if (typeof answer !== 'string' || !answer) throw new Error('The worker returned an empty reply.')
        return answer
      }
      status(result.processing ? 'Writing…' : 'Queued' + (typeof result.queue_position === 'number' ? ' · position ' + result.queue_position : '…'))
    }
  } finally {
    task.dispose()
    if (job && !done) void fetch(job, { method: 'DELETE', keepalive: true, signal: AbortSignal.timeout(5000) }).catch(() => {})
  }
}
