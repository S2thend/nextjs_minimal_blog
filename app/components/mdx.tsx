import { exportImageSource } from './inline-image'
import Link from 'next/link'
import Image from 'next/image'
import { isValidElement, type ComponentProps, type ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { highlight } from 'sugar-high'
import { headingIds } from './heading-ids'
import { MermaidDiagram } from './mermaid-diagram'

function Table({ data }) {
  let headers = data.headers.map((header, index) => (
    <th key={index}>{header}</th>
  ))
  let rows = data.rows.map((row, index) => (
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ))

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  )
}

function CustomLink(props) {
  let href = props.href

  if (href.startsWith('/')) {
    return (
      <Link href={href} {...props}>
        {props.children}
      </Link>
    )
  }

  if (href.startsWith('#')) {
    return <a {...props} />
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />
}

function RoundedImage(props) {
  return <Image alt={props.alt} className="rounded-lg" {...props} src={exportImageSource(props.src)} />
}

const tokenColors: Record<string, string> = {
  class: '#2d5e9d', identifier: '#354150', sign: '#59636a', string: '#176653',
  keyword: '#9b2860', comment: '#58666e', jsxliterals: '#733270',
  property: '#8a4c00', entity: '#8a4c00',
}

function Pre({ children, ...props }: ComponentProps<'pre'>) {
  if (isValidElement<{ className?: string; children?: ReactNode }>(children)) {
    const { className, children: source } = children.props
    if (className?.split(/\s+/).includes('language-mermaid') && typeof source === 'string') {
      return <MermaidDiagram key={source} source={source} />
    }
  }
  return <pre {...props}>{children}</pre>
}

function Code({ children, ...props }) {
  const highlighted = highlight(children)
  const codeHTML = props.style
    ? highlighted.replace(/style="color: var\(--sh-([a-z]+)\)"/g,
        (_, token) => `style="color:var(--post-token-${token}, ${tokenColors[token] ?? '#27303a'})"`)
    : highlighted
  return <code dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />
}

const components = {
  Image: RoundedImage,
  img: (props: ComponentProps<'img'>) => (
    <img {...props} src={exportImageSource(props.src)} />
  ),
  a: CustomLink,
  pre: Pre,
  code: Code,
  Table,
}

export function CustomMDX(props) {
  const options = props.options
  const mdxOptions = options?.mdxOptions
  return (
    <MDXRemote
      {...props}
      options={{
        ...options,
        mdxOptions: {
          ...mdxOptions,
          rehypePlugins: [...(mdxOptions?.rehypePlugins || []), headingIds],
        },
      }}
      components={{ ...components, ...(props.components || {}) }}
    />
  )
}
