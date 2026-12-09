import { newId } from './media.js';
import { useState } from 'react';
import { portfolioTools, searchKey } from '../../shared/portfolio.js';
import { collectionKeys, toolKinds } from '../../shared/site-model.js';
import { toolIconPath } from '../../shared/urls.js';
import { Field, LocalField, SelectField, UploadField, useEditor } from './fields.jsx';

export function CatalogSettings({ update }) {
  const { copy, site, local, resolveAsset } = useEditor();
  const catalog = site.toolCatalog || [];
  const [recent, setRecent] = useState('');
  const [query, setQuery] = useState('');
  const used = new Set([
    ...collectionKeys.flatMap(key => site[key].flatMap(entry => portfolioTools(entry, catalog).map(tool => tool.id))),
    ...[site.profile, site.contact, site.support, ...site.resources].flatMap(group => (group.links || []).map(link => link.iconId))
  ]);
  const visible = catalog.filter(tool => tool.id === recent ||
    searchKey([tool.id, ...Object.values(tool.name)].join(' ')).includes(searchKey(query)));

  function patch(id, values, staged) {
    update(current => ({...current, toolCatalog: (current.toolCatalog || []).map(tool =>
      tool.id === id ? {...tool, ...values} : tool
    )}), staged);
  }

  function add() {
    const tool = {id:newId(), name:{}, kind:'software', icon:''};
    update(current => ({...current, toolCatalog:[...(current.toolCatalog || []), tool]}));
    setRecent(tool.id);
  }

  function remove(id) {
    if (used.has(id)) return;
    update(current => ({...current, toolCatalog:(current.toolCatalog || []).filter(tool => tool.id !== id)}));
  }

  return <section className="editor-stack editor-section">
    <p className="editor-hint">{copy.catalogHint}</p>
    <button type="button" className="button button-accent" onClick={add} disabled={catalog.length >= 120}>{copy.addSoftware}</button>
    <Field label={copy.searchCatalog}>
      <input type="search" dir="auto" value={query} onChange={event => setQuery(event.target.value)} />
    </Field>
    {visible.map(tool => <details className="catalog-row" key={tool.id} open={tool.id === recent || undefined}>
      <summary>
        <span className="catalog-icon" aria-hidden="true">
          {tool.icon && toolIconPath(tool.icon) && <img src={resolveAsset(tool.icon)} alt="" width="30" height="30" referrerPolicy="no-referrer" />}
        </span>
        <bdi>{local(tool.name) || copy.untitled}</bdi>
        <small>{copy[(tool.kind || 'software') + 'Item']}</small>
      </summary>
      <div className="editor-stack catalog-fields">
        <LocalField label={copy.softwareName} value={tool.name} change={name => patch(tool.id,{name})} />
        <SelectField label={copy.softwareKind} value={tool.kind || 'software'} change={kind => patch(tool.id,{kind})}
          options={toolKinds.map(value => ({value, label:copy[value + 'Item']}))} />
        <div className="catalog-logo-editor">
          <span className="catalog-logo-preview" aria-hidden="true">
            {tool.icon && toolIconPath(tool.icon)
              ? <img src={resolveAsset(tool.icon)} alt="" width="40" height="40" referrerPolicy="no-referrer" />
              : <span className="software-mark-empty" />}
          </span>
          <UploadField kind="icon" path={tool.icon} ready={(icon, asset) => patch(tool.id,{icon},asset)}
            label={tool.icon ? copy.replaceLogo : undefined} />
        </div>
        {tool.icon && <button type="button" className="editor-text" onClick={() => patch(tool.id,{icon:''})}>{copy.removeLogo}</button>}
        {used.has(tool.id)
          ? <small className="editor-hint">{copy.softwareInUse}</small>
          : <button type="button" className="editor-text danger-text" onClick={() => remove(tool.id)}>{copy.delete}</button>}
      </div>
    </details>)}
  </section>;
}

function SoftwareField({ entry, edit }) {
  const { copy, local, site } = useEditor();
  const catalog = site.toolCatalog || [];
  const selected = portfolioTools(entry, catalog);
  const selectedIds = new Set(selected.map(tool => tool.id));
  const options = catalog.filter(tool => tool.kind !== 'social' && !selectedIds.has(tool.id) && Object.values(tool.name).some(Boolean));
  const [choice, setChoice] = useState('');
  const value = options.some(tool => tool.id === choice) ? choice : '';

  function remove(id) {
    edit(current => ({...current, tools:(current.tools || []).filter(
      reference => portfolioTools({tools:[reference]}, catalog)[0]?.id !== id
    )}));
  }

  function add() {
    if (!value || selected.length >= 18) return;
    edit(current => ({...current, tools:[...(current.tools || []),value]}));
    setChoice('');
  }

  return <div className="editor-stack">
    {selected.length > 0 && <ul className="editor-chips">
      {selected.map(tool => <li key={tool.id}><bdi>{local(tool.name)}</bdi>
        <button type="button" className="editor-chip-remove" aria-label={copy.delete + ' ' + local(tool.name)}
          onClick={() => remove(tool.id)}>×</button>
      </li>)}
    </ul>}
    <div className="editor-add-row">
      <SelectField label={copy.softwareForEntry} value={value} change={setChoice}
        options={[{value:'',label:copy.chooseSoftware}, ...options.map(tool => ({value:tool.id,label:local(tool.name)}))]} />
      <button type="button" className="button button-secondary" onClick={add} disabled={!value || selected.length >= 18}>
        {copy.add}
      </button>
    </div>
    <small className="editor-hint">{copy.useCatalogHint}</small>
  </div>;
}

function TagsField({ entry, edit }) {
  const { copy, locale, direction } = useEditor();
  const [value, setValue] = useState('');
  const currentTags = entry.tags?.[locale] || [];
  const ready = Boolean(searchKey(value)) && !currentTags.some(item => searchKey(item) === searchKey(value)) && currentTags.length < 20;

  function write(transform) {
    edit(current => ({...current, tags:{...current.tags, [locale]:transform(current.tags?.[locale] || [])}}));
  }

  function add() {
    if (!ready) return;
    write(tags => [...tags,value.trim()]);
    setValue('');
  }

  return <div className="editor-stack">
    {currentTags.length > 0 && <ul className="editor-chips editor-tag-chips">
      {currentTags.map((tag, index) => <li key={index}>
        <bdi>{tag}</bdi><button type="button" className="editor-chip-remove" aria-label={copy.delete + ' ' + tag}
          onClick={() => write(tags => tags.filter((_, position) => position !== index))}>×</button>
      </li>)}
    </ul>}
    <div className="editor-add-row">
      <Field label={copy.searchTag} hint={copy.tagHint}>
        <input value={value} dir={direction} maxLength={60} onChange={event => setValue(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); add(); } }} />
      </Field>
      <button type="button" className="button button-secondary" disabled={!ready} onClick={add}>{copy.addTag}</button>
    </div>
  </div>;
}

export default function PortfolioEditor({ entry, edit }) {
  const { copy, locale } = useEditor();
  return <section className="editor-stack editor-section">
    <h3>{copy.toolsAndTags}</h3>
    <SoftwareField entry={entry} edit={edit} />
    <TagsField key={locale} entry={entry} edit={edit} />
  </section>;
}
