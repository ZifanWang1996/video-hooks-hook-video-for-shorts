import { Container } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { contactStrings as t } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';
import ContactForm from './ContactForm';
import { CopyText } from './CopyText';

export default function ContactPage({content,config}: NativeRouteProps) {
  return <>
    <SiteHeader config={config}/>
    <main id="main-content" className="contact-page"><Container>
      <div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p></div>
      <div className="contact-grid">
        <ContactForm t={t}/>
        <div className="contact-guide">{content.sections?.map(section => <section id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          {section.body && <p><CopyText text={section.body}/></p>}
          {section.items?.map(item => <div key={item.title}><h3>{item.title}</h3><p><CopyText text={item.body}/></p></div>)}
        </section>)}<a href="/#tool">{t.library}</a></div>
      </div>
    </Container></main>
    <SiteFooter config={config}/>
  </>;
}
