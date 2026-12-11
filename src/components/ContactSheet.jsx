import { useId } from 'react';
import { useLanguage } from '../i18n.jsx';
import { ContentBlocks } from './ContentLayout.jsx';
import ContactForm, { hasPrivateContact } from './ContactForm.jsx';
import { ExternalLinks } from './Footer.jsx';
import { renderSection } from './SiteSections.jsx';
import './contact-dialog.css';

// The public dialog, the bookmark without JavaScript and the editor all use this sheet.
export default function ContactSheet({ headingId, onClose, visible = true, level = 'h2' }) {
  const { site, enhanced, preview, text, t, asset } = useLanguage();
  const fallbackId = useId();
  const entry = site.pages.contact;
  const Heading = level;
  const canCompose = Boolean(site.contact.publicEmail || (enhanced && !preview && hasPrivateContact));
  const links = [...site.contact.links, ...site.profile.links].filter((link, index, list) =>
    list.findIndex(item => item.url === link.url) === index);

  return <div className="contact-dialog-sheet" id="contact-form">
    <div className="contact-dialog-topline">
      <p className="eyebrow"><span aria-hidden="true" />{text(entry.eyebrow) || t.contact}</p>
      {(onClose || preview) && <button type="button" className="contact-dialog-close" aria-label={t.contactClose}
        title={t.contactClose} onClick={onClose}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
      </button>}
    </div>
    <header className="contact-dialog-intro" data-align={entry.align}>
      <div>
        <Heading id={headingId || fallbackId}>{text(entry.title) || t.contactEmailTitle}{text(entry.accent) && <> <em>{text(entry.accent)}</em></>}</Heading>
        {text(entry.description) && <p>{text(entry.description)}</p>}
      </div>
      {entry.cover?.src && <img src={asset(entry.cover.src)} alt={text(entry.cover.alt)} width="68" height="68" />}
    </header>
    {canCompose && <ContactForm visible={visible} />}
    {!canCompose && !links.length && <p>{t.contactUnavailable}</p>}
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    {links.length > 0 && <div className="contact-dialog-links">
      <span>{t.social}</span><ExternalLinks links={links} className="contact-dialog-social" />
    </div>}
  </div>;
}
