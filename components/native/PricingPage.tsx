import {Container} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {pricingStrings as t} from '@/lib/ui-strings';
import {CopyText} from './CopyText';
import type {NativeRouteProps} from './registry';

export default function PricingPage({content,config}:NativeRouteProps) {
  const browse = content.ctas?.find(cta => !cta.action);
  return <><SiteHeader config={config}/><main id="main-content" className="inner-page pricing-page"><Container>
    <div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p><p>Try a two-shot nature edit: compare the <a href="/?clip=fern#tool">fern reveal</a> with the <a href="/?clip=aurora#tool">aurora</a>. Both singles are free. A themed pack saves the search by grouping three related clips.</p><p>{t.hold}</p></div>
    {content.sections.map(section => {
      const {id,title,body,items,table}=section;
      return <section key={id} id={id}><h2>{title}</h2>{id==='checkout-note' ? <p>{t.reset}</p> : body && <p><CopyText text={body}/></p>}
        {id==='plans' && items && <fieldset className="billing-picker"><legend>{t.billing}</legend>
          <input id="billing-month" type="radio" name="billing" defaultChecked/><label htmlFor="billing-month">{t.monthly}</label>
          <input id="billing-year" type="radio" name="billing"/><label htmlFor="billing-year">{t.yearly}</label>
          <div className="tier-grid">{[[0,0,''],[1,2,t.packs],[3,4,t.plus]].map(([m,y,benefit])=>{
            const month=items[Number(m)],year=items[Number(y)];
            if(!month || !year)return null;
            function priceLine(line:string){const price=line.match(/\$[\d.]+(?=\s|\.|$)/)?.[0]; const at=price ? line.indexOf(price) : -1;return price && at>=0 ? <>{line.slice(0,at)}<strong className="tier-price">{price}</strong>{line.slice(at+price.length)}</> : line;}
            return <article key={month.title} className="tier"><h3>{month.title}</h3>{m===1 && <strong>{t.recommended}</strong>}<p className={m===0?'':'month-rate'}>{priceLine(month.body)}</p>{m!==0 && <p className="year-rate">{priceLine(year.body)}</p>}{benefit && <p>{benefit}</p>}{m===0 && browse ? <a className="contact-send" href={browse.href}>{browse.label}</a> : <small>{t.status}</small>}</article>;
          })}</div>
        </fieldset>}
        {table && <><div className="pricing-table" tabIndex={0} role="region" aria-label={title}><table><caption>{table.caption}</caption><thead><tr>{table.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{table.rows.map((r,i)=><tr key={i}>{r.cells.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div></>}
      </section>;
    })}
    {!!content.faq?.length && <section><h2>{t.faq}</h2>{content.faq.map(f=><details key={f.question}><summary>{f.question}</summary><p><CopyText text={f.answer}/></p></details>)}</section>}
  </Container></main><SiteFooter config={config}/></>;
}
