import {Container} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {CopyText} from './CopyText';
import {innerStrings} from '@/lib/ui-strings';
export default function RefundsPage({content,config}:NativeRouteProps){return <><SiteHeader config={config}/><main id="main-content" className="inner-page"><Container><div className="refund-sheet"><div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p></div><div className="policy-flow">{content.sections.map(s=><section key={s.id} id={s.id}><h2>{s.title}</h2><p><CopyText text={s.body}/></p>{s.items?.map(i=><div key={i.title}><h3>{i.title}</h3><p><CopyText text={i.body}/></p></div>)}</section>)}</div><a href="/#tool">{innerStrings.library}</a></div></Container></main><SiteFooter config={config}/></>}
