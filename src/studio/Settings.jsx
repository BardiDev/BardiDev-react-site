import { useState } from 'react';
import { en, fa } from '../ui.js';
import { Field, LinkRows, LocalField, SelectField, useEditor } from './fields.jsx';

export function ProfileSettings({ value, change }) {
  const { copy } = useEditor();
  const patch = fields => change({...value, ...fields});
  return <div className="editor-stack editor-section">
    <Field label={copy.displayName}><input value={value.name} onChange={event => patch({name:event.target.value})} /></Field>
    <LocalField label={copy.role} hint={copy.roleHint} value={value.role} change={role => patch({role})} />
    <LinkRows items={value.links} change={links => patch({links})} />
  </div>;
}

export function ContactSettings({ value, change, onProfile }) {
  const { copy } = useEditor();
  return <section className="editor-stack editor-section">
    <h2>{copy.contactDetails}</h2>
    <Field label={copy.publicEmail} hint={copy.contactHint}>
      <input type="email" dir="ltr" value={value.publicEmail} onChange={event => change({...value, publicEmail:event.target.value})} />
    </Field>
    <LinkRows items={value.links} change={links => change({...value, links})} />
    <p className="editor-hint">{copy.sharedLinksHint}</p>
    <button className="button button-secondary" type="button" onClick={onProfile}>{copy.profile} <span aria-hidden="true">↗</span></button>
  </section>;
}

const pageTextFields = {
  home: ['homeContactPitch', 'homeContactMessage'],
  work: ['contactPitch', 'workTogether'],
  contact: ['contactEmailTitle', 'contactEmailHint', 'emailFallback', 'social']
};

function InterfaceLabels({ fields, change }) {
  const { site, locale, direction } = useEditor();
  const defaults = locale === 'fa' ? fa : en;
  const translations = site.translations[locale] || {};
  function translate(key, value) {
    change(current => {
      const updated = {...current.translations[locale]};
      if (value) updated[key] = value;
      else delete updated[key];
      return {...current, translations:{...current.translations, [locale]:updated}};
    });
  }
  return fields.map(key => <Field label={defaults[key] || en[key]} key={key}>
    <input dir={direction} maxLength={600} placeholder={defaults[key] || en[key]} value={translations[key] || ''}
      onChange={event => translate(key, event.target.value)} />
  </Field>);
}

const pageTextLabels = {
  home: ['homeInvitationLabels', 'homeInvitationHint'],
  work: ['collaborationLabels', 'collaborationHint'],
  contact: ['contactLabels', 'contactLabelsHint']
};

export function PageTextSettings({ page, change }) {
  const { copy } = useEditor();
  const [label, hint] = pageTextLabels[page];
  return <details className="editor-section">
    <summary>{copy[label]}</summary>
    <div className="editor-stack">
      <p className="editor-hint">{copy[hint]}</p>
      <InterfaceLabels fields={pageTextFields[page]} change={change} />
    </div>
  </details>;
}

export function SupportSettings({ value, change }) {
  const { copy } = useEditor();
  const patchWallet = (index, fields) => change({...value, wallets: value.wallets.map((wallet, position) =>
    position === index ? {...wallet, ...fields} : wallet
  )});
  return <section className="editor-stack editor-section">
    <h3>{copy.wallets}</h3>
    <p className="editor-hint">{copy.supportSampleHint}</p>
    <datalist id="wallet-networks">
      <option value="Ethereum Mainnet" />
      <option value="BNB Smart Chain" />
    </datalist>
    {value.wallets.map((wallet, index) => <div className="editor-group" key={index}>
      <LocalField label={copy.walletLabel} value={wallet.label} change={label => patchWallet(index, {label})} />
      <Field label={copy.network}><input dir="ltr" list="wallet-networks" maxLength={65}
        value={wallet.network} onChange={event => patchWallet(index, {network:event.target.value})} /></Field>
      <Field label={copy.address} hint={copy.walletHint}><input dir="ltr" maxLength={160} spellCheck={false}
        autoComplete="off" value={wallet.address}
        onChange={event => patchWallet(index, {address:event.target.value})} /></Field>
      <button type="button" className="editor-text danger-text" onClick={() => change({...value, wallets:value.wallets.filter((_, position) => position !== index)})}>{copy.delete}</button>
    </div>)}
    <button className="button button-secondary" type="button" disabled={value.wallets.length >= 12} onClick={() => change({...value,
      wallets:[...value.wallets, {label:{}, network:'', address:''}]
    })}>{copy.addWallet}</button>
    <h3>{copy.donationLinks}</h3>
    <LinkRows items={value.links} change={links => change({...value, links})} />
  </section>;
}

const languagePresets = [
  {id:'ja', label:'日本語', dir:'ltr'},
  {id:'fr', label:'Français', dir:'ltr'},
  {id:'es', label:'Español', dir:'ltr'},
  {id:'ar', label:'العربية', dir:'rtl'},
  {id:'de', label:'Deutsch', dir:'ltr'},
  {id:'he', label:'עברית', dir:'rtl'}
];

export function LanguageSettings({ change, onAdded }) {
  const { copy, site, locale } = useEditor();
  const [newCode, setNewCode] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newDir, setNewDir] = useState('ltr');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const options = site.languages.map(item => ({value:item.id, label:item.label}));
  const search = query.trim().toLocaleLowerCase();
  const fields = Object.keys(en).filter(key => !search ||
    [key, en[key], fa[key]].some(value => value?.toLocaleLowerCase().includes(search)));

  function editLocale(id, patch) {
    change(current => ({...current, languages:current.languages.map(item => item.id === id ? {...item, ...patch} : item)}));
  }
  function add({id, label, dir}) {
    if (!/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,2}$/.test(id) || !label || options.some(item => item.value === id) || options.length >= 12) {
      setError(copy.invalidLocale);
      return;
    }
    change(current => ({...current, languages:[...current.languages, {id,label,dir}]}));
    onAdded(id);
    setNewCode(''); setNewLabel(''); setError('');
  }
  return <section className="editor-stack editor-section">
    <SelectField label={copy.defaultLanguage} value={site.defaultLanguage} options={options} change={defaultLanguage => change(current => ({...current, defaultLanguage}))} />
    {site.languages.map(language => <div className="editor-group" key={language.id}>
      <div className="editor-row">
        <Field label={copy.localeLabel + ' · ' + language.id}>
          <input value={language.label} onChange={event => editLocale(language.id, {label:event.target.value})} />
        </Field>
        <SelectField label={copy.localeDirection} value={language.dir} dir="ltr"
          options={[{value:'ltr', label:'LTR'},{value:'rtl', label:'RTL'}]} change={dir => editLocale(language.id, {dir})} />
      </div>
    </div>)}
    <h3>{copy.languagePresets}</h3>
    <p className="editor-hint">{copy.languagePresetHint}</p>
    <div className="editor-header-tools">
      {languagePresets.map(preset => {
        const exists = options.some(item => item.value === preset.id);
        return <button key={preset.id} type="button" className="button button-secondary"
          lang={preset.id} dir={preset.dir} aria-pressed={locale === preset.id}
          disabled={!exists && options.length >= 12} onClick={() => exists ? onAdded(preset.id) : add(preset)}>{preset.label}</button>;
      })}
    </div>
    <div className="editor-row">
      <Field label={copy.localeCode}><input dir="ltr" placeholder="fr" value={newCode} onChange={event => setNewCode(event.target.value)} /></Field>
      <Field label={copy.localeLabel}><input placeholder="Français" value={newLabel} onChange={event => setNewLabel(event.target.value)} /></Field>
      <SelectField label={copy.localeDirection} value={newDir} dir="ltr"
        options={[{value:'ltr',label:'LTR'},{value:'rtl',label:'RTL'}]} change={setNewDir} />
    </div>
    <button className="button button-secondary" type="button"
      onClick={() => add({id:newCode.trim().toLowerCase(),label:newLabel.trim(),dir:newDir})}>{copy.addLanguage}</button>
    {error && <p role="alert" className="danger-text">{error}</p>}
    <details>
      <summary>{copy.translations}</summary>
      <div className="editor-stack editor-translations">
        <p>{copy.translationHint}</p>
        <Field label={copy.searchLabels}><input type="search" value={query} onChange={event => setQuery(event.target.value)} /></Field>
        {fields.length ? <InterfaceLabels fields={fields} change={change} /> : <p>{copy.noMatchingLabels}</p>}
      </div>
    </details>
  </section>;
}
