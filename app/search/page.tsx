import { GOOGLE } from 'blog.config'
import SearchBox from './search-box'
import { getSearchTopics } from './topics'

export const metadata = { title: 'Search posts' }

export default function SearchPage() {
  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">Search posts</h1>
      <SearchBox topics={getSearchTopics()} measurementId={GOOGLE.analyticsMeasurementId.trim()} />
    </section>
  )
}
