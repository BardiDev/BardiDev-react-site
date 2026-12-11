import { useEffect, useMemo, useState } from 'react';
import initialSite from '../../content/site.json';
import { collectionKeys, emptyPortfolio, emptyResume, emptyStory, pageKeys } from '../../shared/site-model.js';
import { localText } from '../../shared/localization.js';
import { apiOrigin, assetUrl, basePath, siteUrl } from '../runtime.js';
import { withTimeout } from '../with-timeout.js';
import Monogram from '../components/Monogram.jsx';
import { studioCopy } from './copy.js';
import { loadDraft, previousDraftKey, saveDraft } from './drafts.js';
import { EditorContext } from './fields.jsx';
import AppearanceSettings from './AppearanceSettings.jsx';
import { EntryEditor } from './EntryEditor.jsx';
import { CatalogSettings } from './PortfolioEditor.jsx';
import { commitAcknowledged, createKeys, currentModel, makeEntry, publishPayload, restoreModel } from './model.js';
import { prepareFile } from './media.js';
import Preview from './Preview.jsx';
import StudioGuide from './Guide.jsx';
import ResumeSettings from './ResumeSettings.jsx';
import { PortfolioSettings, StorySettings } from './StorySettings.jsx';
import { ContactSettings, LanguageSettings, PageTextSettings, ProfileSettings, SupportSettings } from './Settings.jsx';

const localMode = import.meta.env.DEV && ['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const pageSelection = {group:'pages', key:'home'};
const pageEntry = (pages, key) => pages[key] ?? (key === 'projects' ? pages.work : undefined);

async function adminRequest(path, options = {}) {
  return withTimeout(25000, async signal => {
    const response = await fetch('/api/admin/' + path, {
      credentials: 'same-origin', cache: 'no-store', signal, ...options
    });
    if (response.status === 204) return null;
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(result.code || 'remoteFailed'), {httpStatus:response.status, details:result.details});
    return result;
  });
}

function EditorBrand({ title }) {
  return <div className="editor-brand">
    <Monogram className="brand-mark" />
    <div><strong dir="ltr" translate="no">BARDI<span className="brand-dev">DEV</span></strong><span>{title}</span></div>
  </div>;
}

function EditorNavigation({ site, selection, choose, busy, copy, title }) {
  const [expanded, setExpanded] = useState(false);
  const selected = (group, key) => selection.group === group && selection.key === key;
  const label = (group, key, name) => <button type="button" key={key} disabled={busy}
    className={'editor-nav-button' + (selected(group,key) ? ' selected' : '')} aria-current={selected(group,key) ? 'page' : undefined}
    onClick={() => { choose({group,key}); setExpanded(false); }}>{name}</button>;
  return <aside className="editor-navigation">
    <button type="button" className="editor-navigation-toggle" aria-expanded={expanded} aria-controls="editor-sections"
      onClick={() => setExpanded(value => !value)} disabled={busy}>{copy.sections}<span aria-hidden="true">{expanded ? '−' : '+'}</span></button>
    <nav id="editor-sections" className={expanded ? 'is-open' : undefined} aria-label={copy.pages}>
      <p>{copy.pages}</p>
      {pageKeys.map(key => label('pages',key,key === 'projects' ? copy.projectsPage : copy[key]))}
      <p>{copy.collections}</p>
      {collectionKeys.map(group => <div className="editor-nav-collection" key={group}>
        <button type="button" disabled={busy} className={'editor-nav-button' + (selection.group === group ? ' selected' : '')}
          aria-expanded={selection.group === group} onClick={() => choose({group,key:site[group].length ? 0 : null})}>
          <span>{copy[group]}</span><small>{site[group].length}</small>
        </button>
        {selection.group === group && site[group].length > 0 && <div className="editor-navigation-entries">
          {site[group].map((item, index) => label(group,index,title(item.title) || item.slug || copy.untitled))}
        </div>}
      </div>)}
      <p>{copy.settings}</p>
      {['appearance','profile','catalog','languages'].map(key => label('settings',key,copy[key]))}
    </nav>
  </aside>;
}

function Workspace({ snapshot, setSnapshot, locale, setLocale, copy, setCopyLanguage, copyLanguage, signOut }) {
  const key = snapshot.publicBase + (localMode ? '#local' : '#live');
  const [model, setModel] = useState(null);
  const [selection, setSelection] = useState(pageSelection);
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState('');
  const [details, setDetails] = useState([]);
  const [storage, setStorage] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadDraft(key), loadDraft(previousDraftKey(key))]).then(([draft, previous]) => {
      if (!active) return;
      setModel(restoreModel(snapshot, draft));
      setHasPrevious(Boolean(previous));
    }).catch(() => {
      if (!active) return;
      setStorage('storageError');
      setModel(currentModel(snapshot));
    });
    return () => { active = false; };
  }, [key]);

  useEffect(() => {
    if (!model) return undefined;
    let active = true;
    saveDraft(key, model).then(() => {
      if (active) setStorage(current => current === 'savedExplicit' ? current : 'saved');
    })
      .catch(() => { if (active) setStorage('storageError'); });
    return () => { active = false; };
  }, [key, model]);

  const assets = model?.assets;
  const stagedAssets = useMemo(() => Object.fromEntries(Object.entries(assets || {})
    .map(([path, item]) => [path, {preview:'data:' + item.type + ';base64,' + item.data}])), [assets]);
  if (!model) return <p className="studio-message" role="status">{copy.loading}</p>;

  const { site } = model;
  const language = site.languages.find(item => item.id === locale) || site.languages[0];
  const title = value => localText(value, language.id, site.defaultLanguage);
  const selectedCollection = collectionKeys.includes(selection.group);
  const selectedPage = selection.group === 'pages' ? selection.key : '';
  const entry = selection.group === 'pages' ? pageEntry(site.pages,selection.key)
    : selectedCollection ? site[selection.group][selection.key] : null;
  const appearance = selection.group === 'settings' && selection.key === 'appearance';
  const previewEntry = appearance ? site.pages.home : entry;
  const conflict = !localMode && (model.revision !== snapshot.revision || status === 'conflict');
  const disabled = Boolean(busy);
  const guide = selection.group === 'guide';
  const currentTitle = entry ? title(entry.title) || copy.untitled : copy[selection.key] || copy[selection.group];

  function changeSite(update, staged) {
    setModel(current => ({
      ...current,
      site: update(current.site),
      assets: staged ? {...current.assets, [staged.path]:staged} : current.assets
    }));
    setStorage('savingDraft');
    setStatus(previous => previous === 'conflict' || previous === 'signInRequired' ? previous : '');
    setDetails([]);
  }

  function editEntry(update, staged) {
    const {group, key: selectedKey} = selection;
    changeSite(current => {
      if (group === 'pages') {
        return {...current, pages:{...current.pages,[selectedKey]:update(pageEntry(current.pages,selectedKey))}};
      }
      const old = current[group][selectedKey];
      const updated = update(old);
      const result = {...current,[group]:current[group].map((item,index) => index === selectedKey ? updated : item)};
      if (group === 'categories' && old.slug !== updated.slug && !current.categories.some((item,index) => index !== selectedKey && item.slug === old.slug)) {
        result.projects = current.projects.map(item => item.category === old.slug ? {...item,category:updated.slug} : item);
      }
      const target = current.portfolio?.game.target;
      if (target?.group === group && target.slug === old.slug && old.slug !== updated.slug) {
        result.portfolio = {...current.portfolio, game:{...current.portfolio.game, target:{group, slug:updated.slug}}};
      }
      return result;
    }, staged);
  }

  function choose(target) {
    setSelection(target);
    setShowPreview(false);
    window.scrollTo(0, 0);
  }

  function addEntry() {
    const group = selection.group;
    changeSite(current => ({...current, [group]:[...current[group], makeEntry(current,group)]}));
    choose({group, key:site[group].length});
  }

  function removeEntry() {
    const {group, key: index} = selection;
    if (group === 'categories' && site.projects.some(project => project.category === entry.slug)) {
      setStatus('categoryInUse');
      return;
    }
    if (!window.confirm(copy.confirmDelete)) return;
    changeSite(current => {
      const result = {...current, [group]:current[group].filter((_item, position) => position !== index)};
      const target = current.portfolio?.game.target;
      if (target?.group === group && target.slug === current[group][index].slug) {
        result.portfolio = {...current.portfolio, game:{...current.portfolio.game, target:undefined}};
      }
      return result;
    });
    choose({group,key:site[group].length <= 1 ? null : Math.min(index, site[group].length - 2)});
  }

  async function stage(file, kind, accept) {
    if (busy) return;
    setBusy('uploading');
    try {
      const asset = await prepareFile(file, kind);
      accept(asset.path, asset);
    } catch {
      setStatus('uploadError');
    } finally {
      setBusy('');
    }
  }

  async function publish() {
    if (disabled || conflict || localMode) return;
    setBusy('publishing');
    setStatus('');
    setDetails([]);
    try {
      const publication = publishPayload(model);
      const next = await adminRequest('site', {method:'POST',headers:{'Content-Type':'application/json'},body:publication.payload});
      setModel(current => commitAcknowledged(current, publication, next.revision));
      setSnapshot({...snapshot, site:publication.site, revision:next.revision});
      setStatus('release');
    } catch (error) {
      const code = error.httpStatus === 409 ? 'conflict' : error.issues ? 'invalidContent' : error.message;
      setDetails((error.details || error.issues || []).slice(0, 6).map(item => ({
        path: Array.isArray(item.path) ? item.path.join('.') : item.path, message: item.message
      })));
      setStatus(copy[code] ? code : 'publishFailed');
    } finally {
      setBusy('');
    }
  }

  async function saveNow() {
    if (disabled) return;
    setBusy('savingDraft');
    try {
      await saveDraft(key, model);
      setStorage('savedExplicit');
    } catch {
      setStorage('storageError');
    } finally {
      setBusy('');
    }
  }

  async function refresh(fromPrevious = false) {
    if (disabled) return;
    setBusy('loading');
    try {
      const latest = localMode || fromPrevious ? snapshot : await adminRequest('site');
      const previous = fromPrevious ? await loadDraft(previousDraftKey(key)) : null;
      if (fromPrevious && !previous) {
        setHasPrevious(false);
        return;
      }
      const next = previous ? restoreModel(latest, previous) : currentModel(latest);
      await saveDraft(key, next, model);
      setHasPrevious(true);
      setModel(next);
      setSnapshot(latest);
      choose(pageSelection);
      setDetails([]);
      setStatus(fromPrevious ? 'draftRestored' : 'siteLoaded');
    } catch (error) {
      setStatus(error.httpStatus === 401 ? 'signInRequired' : error.httpStatus ? 'remoteFailed' : 'refreshFailed');
    } finally {
      setBusy('');
    }
  }

  const editor = {
    copy, site, local: title, locale: language.id, direction:language.dir, stage, assets, stagedAssets,
    resolveAsset: value => stagedAssets[value]?.preview || assetUrl(value, snapshot.publicBase)
  };
  return <EditorContext.Provider value={editor}>
    <header className="editor-header">
      <EditorBrand title={copy.studio} />
      <div className="editor-header-tools">
        <button type="button" className="button button-secondary" disabled={disabled}
          onClick={() => choose({group:'guide', key:'guide'})}>{copy.guide}</button>
        <button type="button" className={'button ' + (localMode ? 'button-accent' : 'button-secondary')}
          disabled={disabled} onClick={saveNow}>{copy.saveDraft}</button>
        {!localMode && <button type="button" className="button button-accent" disabled={disabled || conflict}
          onClick={publish}>{copy[busy === 'publishing' ? busy : 'publish']}</button>}
        <a className="button button-secondary" href={snapshot.publicBase}>{copy.seeSite} ↗</a>
        {!localMode && <button type="button" disabled={disabled} className="editor-text" onClick={signOut}>{copy.signOut}</button>}
        <select aria-label={copy.panelLanguage} value={copyLanguage} onChange={event => setCopyLanguage(event.target.value)}>
          <option value="fa">فارسی</option><option value="en">English</option>
        </select>
      </div>
    </header>
    <div className="editor-shell">
      <EditorNavigation site={site} selection={selection} choose={choose} busy={disabled} copy={copy} title={title} />
      <main className="editor-main">
        <div className="editor-toolbar">
          <div className="editor-heading">
            {!guide && <p className="eyebrow">{copy[selection.group] || copy.settings}</p>}
            <h1>{currentTitle}</h1>
            {selectedCollection && entry && <span className="editor-badge">{entry.published ? copy.visible : copy.draft}</span>}
          </div>
          <div className="editor-actions">
            {!guide && <label><span>{copy.contentLanguage}</span><select value={language.id} disabled={disabled} onChange={event => setLocale(event.target.value)}>
              {site.languages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select></label>}
            {selectedCollection && <button type="button" className="button button-secondary" disabled={disabled} onClick={addEntry}>{copy[createKeys[selection.group]]}</button>}
            {localMode && <span className="editor-badge">{copy.local}</span>}
          </div>
        </div>
        <div className="editor-status" role="status">
          {localMode && <span>{copy.localHint}</span>}
          {storage && storage !== busy && <span>{copy[storage]}</span>}
          {busy && <span>{copy[busy]}</span>}
        </div>
        <details className="editor-draft-options">
          <summary>{copy.draftOptions}</summary>
          <p>{copy.draftOptionsHint}</p>
          <div className="editor-header-tools">
            <button type="button" className="button button-secondary" onClick={() => refresh()} disabled={disabled}>{copy.refresh}</button>
            {hasPrevious && <button type="button" className="button button-secondary"
              onClick={() => refresh(true)} disabled={disabled}>{copy.restorePrevious}</button>}
          </div>
        </details>
        {conflict && <div className="content-notice">
          <p>{copy.conflict}</p><button type="button" className="button button-secondary" onClick={() => refresh()} disabled={disabled}>{copy.refresh}</button>
        </div>}
        {status && status !== 'conflict' && <div className={'editor-report ' + (['release','siteLoaded','draftRestored'].includes(status) ? 'editor-success' : '')} role="status">
          <p>{copy[status]}</p>
          {status === 'signInRequired' && <a href="/auth/login" className="inline-link">{copy.login}</a>}
          {details.length > 0 && <ul dir="ltr">{details.map((item, index) => <li key={index}>{item.path} — {item.message}</li>)}</ul>}
        </div>}
        {previewEntry && <div className="editor-mobile-tabs">
          <button type="button" className="button button-secondary" aria-pressed={!showPreview} onClick={() => setShowPreview(false)}>{copy.edit}</button>
          <button type="button" className="button button-secondary" aria-pressed={showPreview} onClick={() => setShowPreview(true)}>{copy.preview}</button>
        </div>}
        {guide ? <StudioGuide language={copyLanguage} /> : <div className={'editor-workbench' + (!previewEntry ? ' no-preview' : '') + (showPreview ? ' preview-mobile' : '')}>
          <fieldset disabled={disabled} className="editor-form">
            {entry && <>
              {['home','work','projects'].includes(selectedPage) && <section className="editor-section editor-stack editor-featured">
                <h2>{copy.featuredPanel}</h2>
                <p className="editor-hint">{copy[selectedPage === 'home' ? 'featuredHomeHint' : 'featuredWorkHint']}</p>
                <button type="button" className="button button-secondary" onClick={() => {
                  const firstFeatured = site.projects.findIndex(project => project.published &&
                    (selectedPage === 'work' ? project.portfolioFeatured ?? project.featured : project.featured));
                  choose({group:'projects', key:site.projects.length ? Math.max(0, firstFeatured) : null});
                }}>{copy.editFeaturedProjects} <span aria-hidden="true">↗</span></button>
              </section>}
              {selectedPage === 'work' && <PortfolioSettings value={site.portfolio}
                change={(update, asset) => changeSite(current => ({...current,
                  portfolio:update(current.portfolio || emptyPortfolio())}), asset)} />}
              {selectedPage === 'contact' && <ContactSettings value={site.contact}
                change={contact => changeSite(current => ({...current, contact}))}
                onProfile={() => choose({group:'settings', key:'profile'})} />}
              {['home','work','contact'].includes(selectedPage) && <PageTextSettings page={selectedPage} change={changeSite} />}
              {selectedPage === 'about' && <>
                <StorySettings value={site.story} change={(update, asset) => changeSite(current => ({...current,
                  story:update(current.story || emptyStory())}), asset)} />
                <ResumeSettings value={site.profile.resume}
                  change={(update, asset) => changeSite(current => ({...current, profile:{...current.profile,
                    resume:update(current.profile.resume || emptyResume())}}), asset)} />
              </>}
              <EntryEditor key={selection.group + ':' + selection.key} group={selection.group} entry={entry} edit={editEntry} contact={selectedPage === 'contact'} />
              {selectedPage === 'support' && <SupportSettings value={site.support}
                change={support => changeSite(current => ({...current, support}))} />}
              {selectedCollection && <button type="button" onClick={removeEntry} className="editor-text danger-text">{copy.delete}</button>}
            </>}
            {appearance && <AppearanceSettings value={site.appearance}
              change={settings => changeSite(current => ({...current, appearance:{...current.appearance, ...settings}}))} />}
            {selection.group === 'settings' && selection.key === 'profile' && <ProfileSettings value={site.profile}
              change={profile => changeSite(current => ({...current, profile}))} />}
            {selection.group === 'settings' && selection.key === 'catalog' && <CatalogSettings update={changeSite} />}
            {selection.group === 'settings' && selection.key === 'languages' && <LanguageSettings change={changeSite} onAdded={setLocale} />}
            {!entry && selectedCollection && <p className="content-notice">{copy.chooseEntry}</p>}
          </fieldset>
          {previewEntry && <Preview entry={previewEntry} group={appearance ? 'pages' : selection.group}
            page={appearance ? 'home' : selectedPage} publicBase={snapshot.publicBase} />}
        </div>}
      </main>
    </div>
  </EditorContext.Provider>;
}

export default function Studio() {
  const elsewhere = !localMode && apiOrigin && location.origin !== apiOrigin;
  const [locale, setLocale] = useState('fa');
  const [copyLanguage, setCopyLanguage] = useState('fa');
  const [snapshot, setSnapshot] = useState(localMode ? {site:initialSite,revision:'local',publicBase:basePath} : null);
  const [status, setStatus] = useState(localMode || !apiOrigin || elsewhere ? '' : 'loading');
  const copy = studioCopy[copyLanguage];

  useEffect(() => {
    document.documentElement.lang = copyLanguage;
    document.documentElement.dir = copyLanguage === 'fa' ? 'rtl' : 'ltr';
  }, [copyLanguage]);

  useEffect(() => {
    if (localMode || !apiOrigin || elsewhere) return undefined;
    let active = true;
    adminRequest('site').then(value => {
      if (active) { setSnapshot(value); setStatus(''); }
    }).catch(error => {
      if (active) setStatus(error.httpStatus === 401 ? 'login' : 'remoteFailed');
    });
    return () => { active = false; };
  }, [elsewhere]);

  async function signOut() {
    try {
      await adminRequest('logout', {method:'POST'});
      setSnapshot(null);
      setStatus('login');
    } catch {
      setStatus('remoteFailed');
    }
  }

  if (snapshot) return <Workspace snapshot={snapshot} setSnapshot={setSnapshot} locale={locale} setLocale={setLocale}
    copy={copy} signOut={signOut} setCopyLanguage={setCopyLanguage} copyLanguage={copyLanguage} />;
  const denied = new URLSearchParams(location.search).get('login') === 'denied';
  return <main className="editor-login">
    <div className="editor-login-card">
      <EditorBrand title={copy.studio} />
      <h1>{copy.loginTitle}</h1>
      <p>{status === 'loading' ? copy.loading : status === 'remoteFailed' ? copy.remoteFailed : apiOrigin ? copy.loginText : copy.setup}</p>
      {denied && <p className="danger-text" role="alert">{copy.denied}</p>}
      {apiOrigin && status !== 'loading' && <a className="button button-accent" href={elsewhere ? apiOrigin + '/studio/' : '/auth/login'}>{copy.login} ↗</a>}
      <a className="inline-link" href={siteUrl || basePath}>{copy.seeSite} ↗</a>
      <select aria-label={copy.panelLanguage} value={copyLanguage} onChange={event => setCopyLanguage(event.target.value)}>
        <option value="fa">فارسی</option><option value="en">English</option>
      </select>
    </div>
  </main>;
}
