import Link from 'next/link'
import Image from 'next/image'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { highlight } from 'sugar-high'
import { headingIds } from './heading-ids'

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
  return <Image alt={props.alt} className="rounded-lg" {...props} />
}

const tokenColors: Record<string, string> = {
  class: '#2d5e9d', identifier: '#354150', sign: '#59636a', string: '#176653',
  keyword: '#9b2860', comment: '#58666e', jsxliterals: '#733270',
  property: '#8a4c00', entity: '#8a4c00',
}

function Code({ children, ...props }) {
  const highlighted = highlight(children)
  const codeHTML = props.style
    ? highlighted.replace(/style="color: var\(--sh-([a-z]+)\)"/g,
        (_, token) => `style="color:${tokenColors[token] ?? '#27303a'}"`)
    : highlighted
  return <code dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />
}

const components = {
  Image: RoundedImage,
  a: CustomLink,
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
