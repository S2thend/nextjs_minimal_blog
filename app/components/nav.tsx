import Link from 'next/link'
import Image from 'next/image'
import { AVATAR, DEPLOY_URL } from '../../blog.config'

const navItems = {
  '/': { name: 'Home', emoji: '🏠' },
  '/1': { name: 'Blog', emoji: '📝' },
  '/search': { name: 'Search', emoji: '🔍' },
  [DEPLOY_URL]: { name: 'Deploy', emoji: '🚀' },
}

export function Navbar() {
  return (
    <nav id="nav" aria-label="Main navigation" className="site-nav">
      {Object.entries(navItems).map(([path, { name, emoji }]) => (
        <Link key={path} href={path} className="gap-1">
          <span aria-hidden="true">{emoji}</span>{name}
        </Link>
      ))}
      <Link className="site-nav-profile" href="https://github.com/S2thend" aria-label="Author’s GitHub profile">
        <Image src={AVATAR} alt="" width={36} height={36} className="rounded-full" />
      </Link>
    </nav>
  )
}
