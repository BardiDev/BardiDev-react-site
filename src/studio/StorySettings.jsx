import { GameTeaserTarget } from './GameSettings.jsx';
import { useState } from 'react';
import { emptyPortfolio, emptyStory, storyLimits } from '../../shared/site-model.js';
import { CheckField, SelectField, selectOptions, Field, ImageField, LocalField, useEditor } from './fields.jsx';
import { newId } from './media.js';

function StoryItems({ group, items, change }) {
  const { copy, local } = useEditor();
  const [newest, setNewest] = useState('');
  const chapters = group === 'chapters';
  const addLabel = chapters ? copy.addChapter : copy.addStoryGame;
  const update = (id, transform, asset) => change(current => current.map(item =>
    item.id === id ? transform(item) : item
  ), asset);

  function move(index, offset) {
    change(current => {
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
  }

  function add() {
    const entry = {id:newId(), title:{}, image:null, ...(chapters ? {period:{}, text:{}} : {})};
    change(current => [...current, entry]);
    setNewest(entry.id);
  }

  return <section className="editor-stack">
    <h3>{chapters ? copy.chapters : copy.storyGames}</h3>
    {items.map((item, index) => {
      const patch = fields => update(item.id, current => ({...current, ...fields}));
      return <details className="editor-group" key={item.id} open={item.id === newest}>
        <summary>{local(item.title) || copy.untitled}</summary>
        <div className="editor-stack">
          <LocalField label={copy.title} value={item.title} change={title => patch({title})} />
          {chapters && <>
            <LocalField label={copy.chapterPeriod} value={item.period} change={period => patch({period})} />
            <LocalField label={copy.chapterStory} value={item.text} change={text => patch({text})} multiline />
          </>}
          <ImageField value={item.image} label={copy.image} ratios={chapters ? undefined : ['2:3','1:1','16:9']} optional
            change={(transform, asset) => update(item.id, current => ({...current, image:transform(current.image)}), asset)} />
          <div className="editor-header-tools">
            <button type="button" className="editor-text" disabled={index === 0} onClick={() => move(index, -1)}>{copy.up}</button>
            <button type="button" className="editor-text" disabled={index === items.length - 1} onClick={() => move(index, 1)}>{copy.down}</button>
            <button type="button" className="editor-text danger-text" onClick={() => change(current => current.filter(value => value.id !== item.id))}>{copy.delete}</button>
          </div>
        </div>
      </details>;
    })}
    <button type="button" className="button button-secondary" onClick={add} disabled={items.length >= storyLimits[group]}>{addLabel}</button>
  </section>;
}

function StoryContactSettings({ value, change }) {
  const { copy } = useEditor();
  return <details className="editor-section">
    <summary>{copy.storyContactSettings}</summary>
    <div className="editor-stack">
      <p className="editor-hint">{copy.storyContactHint}</p>
      <CheckField label={copy.storyContactVisible} checked={value?.visible !== false} change={visible => change({visible})} />
      <LocalField label={copy.title} value={value?.title} change={title => change({title})} />
      <LocalField label={copy.description} value={value?.description} change={description => change({description})} multiline />
      <SelectField label={copy.storyContactLayout} value={value?.layout || 'split'} options={[
        {value:'split', label:copy.storyContactSplit},
        {value:'stacked', label:copy.storyContactStacked}
      ]} change={layout => change({layout})} />
      {[
        ['showDescription', copy.storyContactShowDescription],
        ['showEmail', copy.storyContactShowEmail],
        ['showSupport', copy.storyContactShowSupport],
        ['showSocial', copy.storyContactShowSocial, false]
      ].map(([key, label, defaultValue = true]) => <CheckField key={key} label={label} checked={value?.[key] ?? defaultValue}
        change={checked => change({[key]:checked})} />)}
    </div>
  </details>;
}

export function StorySettings({ value = emptyStory(), change }) {
  const { copy, local } = useEditor();
  const placement = value.gamesPlacement || 'end';
  const exists = value.chapters.some(chapter => placement === 'after:' + chapter.id);
  return <>
    <details className="editor-section">
      <summary>{copy.storySettings}</summary>
      <div className="editor-stack">
        <p className="editor-hint">{copy.storyHint}</p>
        <Field label={copy.gamesPlacement}>
          <select value={placement === 'start' || exists ? placement : 'end'}
            onChange={event => { const gamesPlacement = event.target.value; change(current => ({...current, gamesPlacement})); }}>
            <option value="start">{copy.gamesBefore}</option>
            {value.chapters.map(chapter => <option key={chapter.id} value={'after:' + chapter.id}>
              {copy.gamesAfter} · {local(chapter.period)} · {local(chapter.title) || copy.untitled}
            </option>)}
            <option value="end">{copy.gamesEnd}</option>
          </select>
        </Field>
        {['chapters','games'].map(group => <StoryItems key={group} group={group} items={value[group]}
          change={(transform, asset) => change(current => ({...current, [group]:transform(current[group])}), asset)} />)}
      </div>
    </details>
    <StoryContactSettings value={value.contact}
      change={fields => change(current => ({...current, contact:{...current.contact, ...fields}}))} />
  </>;
}

export function PortfolioSettings({ value = emptyPortfolio(), change }) {
  const { copy } = useEditor();
  const hero = value.hero || {type:'image', layout:'split', youtube:''};
  const setHero = fields => change(current => ({...current, hero:{...hero, ...current.hero, ...fields}}));
  return <details className="editor-section">
    <summary>{copy.portfolioSections}</summary>
    <div className="editor-stack">
      <div className="editor-group editor-stack">
        <h3>{copy.portfolioHero}</h3>
        <SelectField label={copy.heroMedia} value={hero.type} options={selectOptions(['image','video'],copy)} change={type => setHero({type})} />
        <SelectField label={copy.heroLayout} value={hero.layout} options={selectOptions(['split','screen'],copy)} change={layout => setHero({layout})} />
        <p className="editor-hint">{copy.heroHint}</p>
        {hero.type === 'video' && <Field label={copy.youtube}>
          <input type="url" dir="ltr" value={hero.youtube || ''} onChange={event => setHero({youtube:event.target.value})} />
        </Field>}
      </div>
      {['game','about'].map(group => {
        const item = value[group];
        const update = (transform, asset) => change(current => ({...current, [group]:transform(current[group])}), asset);
        const patch = fields => update(current => ({...current, ...fields}));
        return <section className="editor-stack editor-group" key={group}>
          <h3>{group === 'game' ? copy.portfolioGame : copy.portfolioStoryLink}</h3>
          <LocalField label={copy.title} value={item.title} change={title => patch({title})} />
          <LocalField label={copy.description} value={item.description} change={description => patch({description})} multiline />
          {group === 'game' && <>
            <GameTeaserTarget target={item.target} change={target => patch({target})} />
            <Field label={copy.portfolioGameUrl} hint={copy.portfolioGameUrlHint}>
              <input type="url" dir="ltr" value={item.url} onChange={event => patch({url:event.target.value})} />
            </Field>
            <ImageField value={item.cover} optional
              change={(transform, asset) => update(current => ({...current, cover:transform(current.cover)}), asset)} />
          </>}
        </section>;
      })}
    </div>
  </details>;
}
