import {Container} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {CopyText} from './CopyText';
import {innerStrings} from '@/lib/ui-strings';
export default function TermsPage({content,config}:NativeRouteProps){return <><SiteHeader config={config}/><main id="main-content" className="inner-page"><Container><div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p></div><div className="terms-index"><nav aria-label={innerStrings.contents}><ul>{content.sections.map(s=><li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ul></nav><div className="policy-flow">{content.sections.map(s=><section key={s.id} id={s.id}><h2>{s.title}</h2><p><CopyText text={s.body}/></p>{s.items?.map(i=><div key={i.title}><h3>{i.title}</h3><p><CopyText text={i.body}/></p></div>)}</section>)}</div></div><a href="/#tool">{innerStrings.library}</a></Container></main><SiteFooter config={config}/></>}
