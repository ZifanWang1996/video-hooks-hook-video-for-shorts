import { Container } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { clipLibraryStrings } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';
import ToolReading from './ToolReading';
import Opening from './Opening';
import ClipLibrary from './ClipLibrary';
import { CopyText } from './CopyText';

export default function HookVideoForShortsPage({route,content,config}: NativeRouteProps) {
  return <>
    <SiteHeader config={config} />
    <main id="main-content" className="shorts-page"><Container>
      <div className="shorts-intro"><h1>{content.h1}</h1><p><CopyText text={content.heroText}/></p></div>
      <Opening/>
      <ClipLibrary t={clipLibraryStrings}/>
      <ToolReading content={content}/>
    </Container></main>
    <SiteFooter config={config} />
  </>;
}
