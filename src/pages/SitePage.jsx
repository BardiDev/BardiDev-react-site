import { useLanguage } from '../i18n.jsx';
import { ContentBlocks, ContentHeader, ContentTitle } from '../components/ContentLayout.jsx';
import { ExternalLinks } from '../components/Footer.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import { Media } from '../components/Media.jsx';
import ContactForm, { hasPrivateContact } from '../components/ContactForm.jsx';
import Meta from '../components/Meta.jsx';
import Monogram from '../components/Monogram.jsx';
import Resume from '../components/Resume.jsx';
import { SupportHeader, SupportOptions } from '../components/Support.jsx';

export function ContactPanel() {
  const { site, t, preview, enhanced } = useLanguage();
  const links = [...site.contact.links, ...site.profile.links].filter((link, index, all) =>
    all.findIndex(item => item.url === link.url) === index
  );
  const hasEmail = Boolean(site.contact.publicEmail) || (enhanced && !preview && hasPrivateContact);
  if (!hasEmail && !links.length) return null;
  return <div className="contact-channels" data-single={!hasEmail || !links.length}>
    <ContactForm />
    {links.length > 0 && <aside className="contact-channel-card contact-social">
      <h2>{t.social}</h2>
      <ExternalLinks links={links} className="contact-social-links" />
    </aside>}
  </div>;
}

function MetaActions({ name }) {
  const { site } = useLanguage();
  if (name === 'support') return <SupportOptions />;
  if (name === 'about') return <ExternalLinks links={site.profile.links} className="profile-links" />;
  return name === 'contact' ? <ContactPanel /> : null;
}

export default function SitePage({ name, embedded = false }) {
  const { site } = useLanguage();
  const entry = site.pages[name];
  const Layout = embedded ? 'div' : 'main';
  const contact = name === 'contact';
  return <Layout className={'wrap-wide interior-page ' + name + '-page'} id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={entry} />
    {contact ? <div className="contact-page-hero">
      <ContentTitle entry={entry} className="page-intro" />
      <div className="contact-compass">
        {entry.cover?.src ? <Media image={entry.cover} className="contact-compass-image" eager />
          : <Monogram className="contact-compass-brand" />}
      </div>
    </div> : name === 'support' ? <SupportHeader entry={entry} /> : <ContentHeader entry={entry} profile={name === 'about'} />}
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    <MetaActions name={name} />
    {name === 'about' && <Resume />}
  </Layout>;
}
