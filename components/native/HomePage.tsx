import { Container } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';
import OpenerStudio from './OpenerStudio';
export default function HomePage({config}: NativeRouteProps) {
  return <><SiteHeader config={config}/><main id="main-content"><Container><OpenerStudio/></Container></main><SiteFooter config={config}/></>;
}
