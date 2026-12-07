import { useState } from 'react';
import { sectionKeys } from '../../shared/site-model.js';
import { Field, ImageField, LocalField, SelectField, selectOptions, useEditor } from './fields.jsx';
import { makeImage } from './media.js';

const types = ['heading','text','image','video','link','section'];
const sectionLabel = (name, copy) => copy['section' + name[0].toUpperCase() + name.slice(1)];
function newBlock(type) {
  const fields = {
    heading: {text: {}}, text: {text: {}}, image: {image: makeImage(), caption: {}},
    video: {title: {}, youtube: '', aparat: ''}, link: {link: {label: {}, url: ''}},
    section: {section: 'featured'}
  };
  return {id: crypto.randomUUID(), type, width: 'full', align: 'start', ...fields[type]};
}

function BlockFields({ block, change }) {
  const { copy } = useEditor();
  const patch = fields => change(current => ({...current, ...fields}));
  if (block.type === 'heading' || block.type === 'text') return <LocalField label={copy[block.type]} value={block.text}
    multiline={block.type === 'text'} change={text => patch({text})} />;
  if (block.type === 'image') return <>
    <ImageField value={block.image} change={(edit, asset) => change(current => ({...current, image: edit(current.image)}), asset)} />
    <LocalField label={copy.caption} value={block.caption} change={caption => patch({caption})} />
  </>;
  if (block.type === 'video') return <>
    <LocalField label={copy.title} value={block.title} change={title => patch({title})} />
    <Field label={copy.youtube}><input type="url" dir="ltr" value={block.youtube} onChange={event => patch({youtube: event.target.value})} /></Field>
    <Field label={copy.aparat}><input type="url" dir="ltr" value={block.aparat} onChange={event => patch({aparat: event.target.value})} /></Field>
  </>;
  if (block.type === 'link') return <>
    <LocalField label={copy.linkLabel} value={block.link.label} change={label => patch({link: {...block.link, label}})} />
    <Field label={copy.url}><input type="url" dir="ltr" value={block.link.url} onChange={event => patch({link: {...block.link, url: event.target.value}})} /></Field>
  </>;
  return <SelectField label={copy.sectionTitle} value={block.section} change={section => patch({section})}
    options={sectionKeys.map(value => ({value, label:sectionLabel(value,copy)}))} />;
}

export function BlocksEditor({ blocks, change }) {
  const [kind, setKind] = useState('text');
  const [expanded, setExpanded] = useState('');
  const { copy, local } = useEditor();
  function add() {
    const block = newBlock(kind);
    change(current => [...current, block]);
    setExpanded(block.id);
  }
  function move(index, offset) {
    change(current => {
      const updated = [...current];
      [updated[index], updated[index + offset]] = [updated[index + offset], updated[index]];
      return updated;
    });
  }
  return <section className="editor-stack">
    <h3>{copy.blocks}</h3>
    <ol className="editor-blocks">
      {blocks.map((block, index) => {
        const open = expanded === block.id;
        const label = local(block.text || block.title || block.caption || block.link?.label);
        function edit(update, asset) {
          change(current => current.map(item => item.id === block.id ? update(item) : item), asset);
        }
        return <li key={block.id} className="editor-block">
          <div className="editor-block-header">
            <button type="button" className="editor-expand" aria-expanded={open} onClick={() => setExpanded(open ? '' : block.id)}>
              <span>{block.type === 'section' ? sectionLabel(block.section,copy) : copy[block.type]}</span>{label && <small>{label}</small>}
            </button>
            <button type="button" className="editor-icon" disabled={index === 0} title={copy.up} aria-label={copy.up} onClick={() => move(index, -1)}>↑</button>
            <button type="button" className="editor-icon" disabled={index === blocks.length - 1} title={copy.down} aria-label={copy.down} onClick={() => move(index, 1)}>↓</button>
            <button type="button" className="editor-icon danger-text" title={copy.delete} aria-label={copy.delete}
              onClick={() => change(current => current.filter(item => item.id !== block.id))}>×</button>
          </div>
          {open && <div className="editor-stack editor-block-fields">
            {block.type !== 'section' && <div className="editor-row">
              <SelectField label={copy.width} value={block.width} options={selectOptions(['full','half','narrow'],copy)} change={width => edit(current => ({...current, width}))} />
              <SelectField label={copy.alignment} value={block.align} options={selectOptions(['start','center','end'],copy)} change={align => edit(current => ({...current, align}))} />
            </div>}
            <BlockFields block={block} change={edit} />
          </div>}
        </li>;
      })}
    </ol>
    <div className="editor-add-row">
      <SelectField label={copy.newBlock} value={kind} change={setKind} options={selectOptions(types,copy)} />
      <button type="button" className="button button-secondary" onClick={add}>{copy.add}</button>
    </div>
  </section>;
}
