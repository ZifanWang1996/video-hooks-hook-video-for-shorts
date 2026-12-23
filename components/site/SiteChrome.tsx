'use client';

import type { SiteConfig } from '@/lib/site-config';
import { usePathname } from 'next/navigation';
import { Container } from '@/components/Layout';
import { chromeStrings as t } from '@/lib/ui-strings';

export function SiteHeader({config, currentPath}: {config: SiteConfig; currentPath?: string}) {
  const pathname = usePathname();
  const activePath = currentPath ?? pathname ?? '/';
  const normalize = (path: string) => path.replace(/\/+$/, '') || '/';
  const links = (desktop = false) => config.nav
    .filter(({href, label}) => !desktop || normalize(href) !== '/' || label !== config.brandName)
    .map(({href,label}) => <a key={href} href={href} aria-current={normalize(href) === normalize(activePath) ? 'page' : undefined}>{label}</a>);
  return <>
    <a className="skip-link" href="#main-content">{t.skip}</a>
    <header className="site-header"><Container><div className="header-row">
      <a className="site-brand" href="/">{config.brandLogo && <img src={config.brandLogo} alt="" width={28} height={28}/>}<span>{config.brandName}</span></a>
      <nav className="desktop-nav" aria-label={t.nav}>{links(true)}</nav>
      <details className="mobile-nav"><summary>{t.menu}</summary><nav aria-label={t.nav}>{links()}</nav></details>
    </div></Container></header>
  </>;
}

export function SiteFooter({config}: {config: SiteConfig}) {
  return <footer className="site-footer"><Container><div className="footer-grid">
    <a className="site-brand" href="/">{config.brandLogo && <img src={config.brandLogo} alt="" width={28} height={28}/>}<span>{config.brandName}</span></a>
    {config.footerGroups?.map(group => <nav key={group.title} aria-label={group.title}><h2>{group.title}</h2><ul>{group.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul></nav>)}
  </div>{config.footerNote && <p>{config.footerNote}</p>}</Container></footer>;
}
