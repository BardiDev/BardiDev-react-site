import { useState } from 'react';
import { gameLimits } from '../../shared/game-details.js';
import { Field, ImageField, LocalField, useEditor } from './fields.jsx';
import { makeImage, newId } from './media.js';

export default function GameGalleryEditor({ items, change }) {
  const { copy, local } = useEditor();
  const [expanded, setExpanded] = useState('');

  function add(type) {
    const media = type === 'image' ? {image:makeImage(), caption:{}} : {title:{}, youtube:'', poster:null};
    const id = newId();
    change(current => [...current, {id, type, ...media}]);
    setExpanded(id);
  }

  function update(id, edit, asset) {
    change(current => current.map(item => item.id === id ? edit(item) : item), asset);
  }

  function move(index, offset) {
    change(current => {
      const updated = [...current];
      [updated[index], updated[index + offset]] = [updated[index + offset], updated[index]];
      return updated;
    });
  }

  return <section className="editor-stack">
    <h3>{copy.gameMedia}</h3>
    <p className="editor-hint">{copy.gameMediaHint}</p>
    <ol className="editor-blocks">
      {items.map((item, index) => {
        const patch = fields => update(item.id, current => ({...current, ...fields}));
        const mediaName = item.type === 'image' ? copy.gameScreenshot : copy.gameTrailer;
        const label = local(item.caption || item.title);
        const open = expanded === item.id;
        return <li className="editor-block" key={item.id}>
          <div className="editor-block-header">
            <button type="button" className="editor-expand" aria-expanded={open} onClick={() => setExpanded(open ? '' : item.id)}>
              <span>{mediaName}</span>{label && <small>{label}</small>}
            </button>
            <button type="button" className="editor-icon" disabled={index === 0} title={copy.up} aria-label={copy.up} onClick={() => move(index, -1)}>↑</button>
            <button type="button" className="editor-icon" disabled={index === items.length - 1} title={copy.down} aria-label={copy.down} onClick={() => move(index, 1)}>↓</button>
            <button type="button" className="editor-icon danger-text" title={copy.delete} aria-label={copy.delete}
              onClick={() => change(current => current.filter(media => media.id !== item.id))}>×</button>
          </div>
          {open && <div className="editor-stack editor-block-fields">
              {item.type === 'image' ? <>
                <ImageField value={item.image} label={copy.gameScreenshot}
                  change={(edit, asset) => update(item.id, current => ({...current, image:edit(current.image)}), asset)} />
                <LocalField label={copy.caption} value={item.caption} change={caption => patch({caption})} />
              </> : <>
                <LocalField label={copy.title} value={item.title} change={title => patch({title})} />
                <Field label={copy.youtube}><input type="url" dir="ltr" value={item.youtube}
                  onChange={event => patch({youtube:event.target.value})} /></Field>
                <ImageField value={item.poster} label={copy.gameTrailerPoster} optional
                  change={(edit, asset) => update(item.id, current => ({...current, poster:edit(current.poster)}), asset)} />
              </>}
          </div>}
        </li>;
      })}
    </ol>
    <div className="editor-header-tools">
      <button type="button" className="button button-secondary" disabled={items.length >= gameLimits.media} onClick={() => add('image')}>
        {copy.gameAddScreenshot}
      </button>
      <button type="button" className="button button-secondary" disabled={items.length >= gameLimits.media} onClick={() => add('video')}>
        {copy.gameAddTrailer}
      </button>
    </div>
  </section>;
}
