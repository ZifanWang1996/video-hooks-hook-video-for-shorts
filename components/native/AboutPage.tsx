import {Container} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {CopyText} from './CopyText';
import {innerStrings} from '@/lib/ui-strings';
export default function AboutPage({content,config}:NativeRouteProps){return <><SiteHeader config={config}/><main id="main-content" className="inner-page"><Container><div className="about-spread"><div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p></div><figure><img src="/clips/fern.jpg" alt={innerStrings.fern}/><img src="/clips/aurora.jpg" alt={innerStrings.aurora}/></figure></div><a href="/#tool">{innerStrings.library}</a><div className="policy-flow">{content.sections.map(s=><section key={s.id} id={s.id}><h2>{s.title}</h2><p><CopyText text={s.body}/></p>{s.items?.map(i=><div key={i.title}><h3>{i.title}</h3><p><CopyText text={i.body}/></p></div>)}</section>)}</div></Container></main><SiteFooter config={config}/></>}
