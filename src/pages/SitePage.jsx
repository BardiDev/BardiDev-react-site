import { useLanguage } from '../i18n.jsx';
import { ContentBlocks } from '../components/ContentLayout.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import ContactSheet from '../components/ContactSheet.jsx';
import Meta from '../components/Meta.jsx';
import Resume from '../components/Resume.jsx';
import { SupportHeader, SupportOptions } from '../components/Support.jsx';
import Story, { StoryEndActions } from '../components/Story.jsx';

export default function SitePage({ name, embedded = false }) {
  const { site } = useLanguage();
  const entry = site.pages[name];
  const Layout = embedded ? 'div' : 'main';
  return <Layout className={'wrap-wide interior-page ' + name + '-page'} id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={entry} />
    {name === 'contact' ? <div className="contact-sheet-preview"><ContactSheet level="h1" /></div> : <>
      {name === 'support' ? <SupportHeader entry={entry} /> : <Story entry={entry} />}
      <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
      {name === 'support' ? <SupportOptions /> : <><Resume /><StoryEndActions /></>}
    </>}
  </Layout>;
}
