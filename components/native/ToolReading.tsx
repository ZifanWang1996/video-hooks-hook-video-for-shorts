import type {NativeRouteProps} from './registry';
import {CopyText} from './CopyText';

export default function ToolReading({content}:{content:NativeRouteProps['content']}) {
  return <div className="tool-reading">{content.sections.map(section=><section key={section.id} id={section.id}>
    {section.id==='closing' && content.faq?.map(entry=><details key={entry.question}><summary>{entry.question}</summary><p><CopyText text={entry.answer}/></p></details>)}
    <h2>{section.title}</h2><p><CopyText text={section.body}/></p>
    {section.items?.map(item=><div key={item.title}><h3>{item.title}</h3><p><CopyText text={item.body}/></p></div>)}
    {section.steps?.length ? <ol>{section.steps.map(step=><li key={step.title}><h3>{step.title}</h3><p><CopyText text={step.body}/></p></li>)}</ol> : null}
    {section.id==='closing' && content.ctas?.filter(cta=>cta.primary).map(cta=><a key={cta.href} href={cta.href}>{cta.label}</a>)}
  </section>)}</div>;
}
