import { useId, useState } from 'react';
import { avatarPath, httpsUrl } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { ContentHeader, ContentTitle } from './ContentLayout.jsx';
import { ExternalLinks } from './Footer.jsx';
import { Media } from './Media.jsx';
import './support.css';

const portrait = {src:avatarPath, ratio:'1:1', fit:'contain'};

export function SupportHeader({ entry }) {
  const { t } = useLanguage();
  if (entry.cover?.src) return <ContentHeader entry={entry} />;
  return <div className="support-hero">
    <div className="support-hero-copy" data-align={entry.align}>
      <ContentTitle entry={entry} className="page-intro" />
      <a className="inline-link support-jump" href="#support-options">
        {t.supportOptions} <span aria-hidden="true">↓</span>
      </a>
    </div>
    <div className="support-portrait" aria-hidden="true"><Media image={portrait} eager interactive /></div>
  </div>;
}

function MethodHeading({ kind, label, detail }) {
  return <div className="support-card-heading">
    <span className="support-mark" data-kind={kind} aria-hidden="true">{kind === 'link' && '↗'}</span>
    <div>
      <p className="eyebrow">{detail}</p>
      <h3>{label}</h3>
    </div>
  </div>;
}

function Wallet({ entry }) {
  const { t, text, enhanced } = useLanguage();
  const [status, setStatus] = useState('');
  const sample = !entry.address || entry.address.startsWith('demo:');

  async function copy() {
    try {
      await navigator.clipboard.writeText(entry.address);
      setStatus('copied');
    } catch {
      setStatus('copyError');
    }
  }

  return <article className="support-card" data-kind="wallet">
    <MethodHeading kind="wallet" label={text(entry.label) || t.wallet}
      detail={entry.network ? <bdi dir="ltr">{entry.network}</bdi> : t.wallet} />
    <code dir={sample ? undefined : 'ltr'}>{sample ? t.sampleAddress : entry.address}</code>
    <div className="support-card-action">
      {sample ? <span className="support-sample">{t.supportDemo}</span>
        : enhanced && <button type="button" onClick={copy} className="button button-secondary">{t.copyAddress}</button>}
      {status && <span className="wallet-status" role="status">{t[status]}</span>}
    </div>
  </article>;
}

function SupportLink({ link }) {
  const { t, text } = useLanguage();
  const sample = link.url === 'https://example.com/#support-demo';
  return <article className="support-card" data-kind="link">
    <MethodHeading kind="link" label={text(link.label) || t.donation} detail={t.donation} />
    <div className="support-card-action">
      {sample ? <span className="support-sample">{t.supportDemo}</span>
        : <ExternalLinks links={[link]} className="support-link" />}
    </div>
  </article>;
}

export function SupportOptions() {
  const { site, t } = useLanguage();
  const heading = useId();
  const { links, wallets } = site.support;
  const validLinks = links.filter(link => httpsUrl(link.url));
  return <section id="support-options" aria-labelledby={heading} className="support-methods">
    <h2 id={heading}>{t.supportOptions}</h2>
    {wallets.length || validLinks.length ? <div className="support-grid">
      {wallets.map((wallet, index) => <Wallet entry={wallet} key={wallet.address + index} />)}
      {validLinks.map((link, index) => <SupportLink link={link} key={link.url + index} />)}
    </div> : <p className="content-notice">{t.noWallets}</p>}
  </section>;
}
