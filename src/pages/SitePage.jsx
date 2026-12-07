import { useState } from 'react';
import { useLanguage } from '../i18n.jsx';
import { ContentBlocks, ContentHeader } from '../components/ContentLayout.jsx';
import { ExternalLinks } from '../components/Footer.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import ContactForm, { hasPrivateContact } from '../components/ContactForm.jsx';
import Meta from '../components/Meta.jsx';
import Monogram from '../components/Monogram.jsx';
import Resume from '../components/Resume.jsx';

function Wallet({ entry }) {
  const { t, text } = useLanguage();
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(entry.address);
      setStatus(t.copied);
    } catch {
      setStatus(t.copyError);
    }
  }
  return <section className="wallet-card">
    <div><p className="eyebrow">{t.wallet} · <bdi>{entry.network}</bdi></p>
      <h2>{text(entry.label)}</h2></div>
    <code dir="ltr">{entry.address}</code>
    <button type="button" onClick={copy} className="button button-secondary">{t.copyAddress}</button>
    {status && <span className="wallet-status" role="status">{status}</span>}
  </section>;
}

function SupportOptions() {
  const { site, t } = useLanguage();
  const { links, wallets } = site.support;
  if (!links.length && !wallets.length) return <p className="content-notice">{t.noWallets}</p>;
  return <section aria-label={t.supportOptions} className="support-methods">
    <div className="wallet-grid">{wallets.map((wallet, index) => <Wallet entry={wallet} key={wallet.address + index} />)}</div>
    <ExternalLinks links={links} className="profile-links" />
  </section>;
}

export function ContactPanel() {
  const { site, t, preview } = useLanguage();
  const links = [...site.contact.links, ...site.profile.links].filter((link, index, all) =>
    all.findIndex(item => item.url === link.url) === index
  );
  const hasEmail = Boolean(site.contact.publicEmail) || (!preview && hasPrivateContact);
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
  return <Layout className={'wrap-wide interior-page' + (contact ? ' contact-page' : '')} id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={entry} />
    {contact ? <div className="contact-page-hero" data-has-cover={Boolean(entry.cover?.src)}>
      <ContentHeader entry={entry} />
      {!entry.cover?.src && <div className="contact-compass" aria-hidden="true">
        <Monogram className="contact-compass-brand" />
      </div>}
    </div> : <ContentHeader entry={entry} profile={name === 'about'} />}
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    <MetaActions name={name} />
    {name === 'about' && <Resume />}
  </Layout>;
}
