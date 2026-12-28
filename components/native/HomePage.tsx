import { Container } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { clipLibraryStrings } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';
import ToolReading from './ToolReading';
import Opening from './Opening';
import ClipLibrary from './ClipLibrary';
import { CopyText } from './CopyText';

export default function HomePage({route,content,config}: NativeRouteProps) {
  return <>
    <SiteHeader config={config} />
    <main id="main-content">
      <div className="library-stage"><Container>
        <div className="library-intro"><h1>{content.h1}</h1></div>
        <Opening/>
        <div className="library-intro"><h2>Clip library</h2><p><CopyText text={content.heroText}/></p></div>
        <ClipLibrary t={clipLibraryStrings}/>
      </Container></div>
      <Container><ToolReading content={content}/></Container>
    </main>
    <SiteFooter config={config} />
  </>;
}
