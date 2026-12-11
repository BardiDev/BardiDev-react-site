import { useContext, createContext } from 'react';
import { builtInImages, imagePath } from '../../shared/urls.js';
import { storeActions } from '../../shared/site-model.js';
import { makeImage } from './media.js';

export const EditorContext = createContext(null);
export const useEditor = () => useContext(EditorContext);

export function Field({ label, hint, children }) {
  return <label className="editor-field">
    <span>{label}</span>{children}{hint && <small>{hint}</small>}
  </label>;
}

export function LocalField({ label, hint, value, change, multiline = false }) {
  const { locale, direction } = useEditor();
  const attributes = {value: value?.[locale] || '', dir: direction, onChange: event => change({...value, [locale]: event.target.value})};
  return <Field label={label} hint={hint}>{multiline ? <textarea rows={4} {...attributes} /> : <input {...attributes} />}</Field>;
}

export function SelectField({ label, value, change, options, dir }) {
  return <Field label={label}>
    <select value={value} dir={dir} onChange={event => change(event.target.value)}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </Field>;
}

export function selectOptions(values, copy) {
  return values.map(value => ({value, label: copy[value] || value}));
}

export function CheckField({label, checked, change}) {
  return <label className="editor-check"><input type="checkbox" checked={checked} onChange={event => change(event.target.checked)} /><span>{label}</span></label>;
}

const uploadTypes = {
  image:{accept:'image/jpeg,image/png,image/webp', label:'uploadImage'},
  icon:{accept:'image/jpeg,image/png,image/webp', label:'uploadLogo', hint:'logoHint'},
  zip:{accept:'.zip,application/zip,application/x-zip-compressed', label:'zip', hint:'zipHint'},
  pdf:{accept:'.pdf,application/pdf', label:'uploadResume', hint:'pdfHint'}
};

export function UploadField({ kind, ready, path, label: customLabel }) {
  const { copy, stage, assets } = useEditor();
  const type = uploadTypes[kind];
  const label = customLabel || copy[type.label];
  return <Field label={label} hint={assets[path]?.name || copy[type.hint]}>
    <input type="file" accept={type.accept}
      onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) stage(file, kind, ready);
      }} />
  </Field>;
}

export function ImageField({ value, change, optional = false, label, ratios = ['16:9','1:1'] }) {
  const { copy, resolveAsset } = useEditor();
  if (!value) return <button className="button button-secondary" type="button" onClick={() => change(() => ({...makeImage(), ratio:ratios[0]}))}>{copy.add} {label || copy.cover}</button>;
  const patch = fields => change(current => ({...current, ...fields}));
  return <div className="editor-group image-field">
    {value.src && imagePath(value.src) && <img className="editor-thumb" alt="" src={resolveAsset(value.src)} referrerPolicy="no-referrer" />}
    <UploadField kind="image" path={value.src} ready={(path, asset) => change(current => ({...current, src: path}), asset)} />
    <SelectField label={copy.chooseDemo} value={builtInImages.includes(value.src) ? value.src : ''}
      options={[{value: '', label: copy.customImage}, ...builtInImages.map(path => ({value: path, label: path.slice(path.lastIndexOf('/') + 1)}))]}
      change={value => { if (value) patch({src: value}); }} />
    <Field label={copy.imageUrl}><input dir="ltr" type="text" value={value.src} onChange={event => patch({src:event.target.value})} /></Field>
    <LocalField label={copy.alt} value={value.alt} change={alt => patch({alt})} />
    <div className="editor-row">
      <SelectField label={copy.ratio} value={value.ratio} dir="ltr" options={selectOptions(ratios,copy)} change={ratio => patch({ratio})} />
      <SelectField label={copy.fit} value={value.fit} options={[{value:'contain',label:copy.contain},{value:'cover',label:copy.coverFit}]} change={fit => patch({fit})} />
      {value.fit === 'cover' && <SelectField label={copy.focus} value={value.focus} options={selectOptions(['top','center','bottom'],copy)} change={focus => patch({focus})} />}
    </div>
    {optional && <button type="button" className="editor-text danger-text" onClick={() => change(() => null)}>{copy.removeImage}</button>}
  </div>;
}

export function LinkRows({ items, change, store = false }) {
  const { copy, site, local } = useEditor();
  const icons = (site.toolCatalog || []).filter(tool => tool.kind === 'social');
  const options = [{value:'', label:store ? copy.autoPlatformIcon : copy.noLinkIcon}, ...icons.map(tool => ({value:tool.id, label:local(tool.name) || tool.id}))];
  const edit = (index, fields) => change(items.map((link, position) => position === index ? {...link, ...fields} : link));
  return <div className="editor-rows">
    {items.map((link, index) => <div className="editor-group" key={index}>
      <LocalField label={copy.linkLabel} value={link.label} change={label => edit(index, {label})} />
      <Field label={copy.url}><input type="url" dir="ltr" value={link.url} onChange={event => edit(index, {url: event.target.value})} /></Field>
      {store && <SelectField label={copy.linkAction} value={link.action || 'view'}
        options={storeActions.map(value => ({value,label:copy['link_' + value]}))}
        change={action => edit(index, {action})} />}
      {(store || icons.length > 0 || link.iconId) && <SelectField label={copy.linkIcon} value={link.iconId || ''}
        options={options} change={iconId => edit(index, {iconId})} />}
      <button className="editor-text danger-text" type="button" onClick={() => change(items.filter((_, position) => position !== index))}>{copy.delete}</button>
    </div>)}
    <button className="button button-secondary" type="button" disabled={items.length >= (store ? 8 : 16)}
      onClick={() => change([...items, {label:{}, url:'', ...(store ? {action:'view'} : {})}])}>{copy.addLink}</button>
  </div>;
}
