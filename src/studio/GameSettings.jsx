import GameGalleryEditor from './GameGalleryEditor.jsx';
import { gameLimits, gameMetadataFields, gameMetadataKeys, gameStatusKeys, gameStatuses, gameTargetEntry, isGameEntry, requirementFields } from '../../shared/game-details.js';
import { CheckField, Field, LocalField, SelectField, useEditor } from './fields.jsx';
import { newId } from './media.js';

function GameList({ value, change, group }) {
  const { copy, local } = useEditor();
  const requirements = group === 'requirements';
  const items = value[group] || [];
  const edit = (id, fields) => change({[group]:items.map(item => item.id === id ? {...item, ...fields} : item)});

  function add() {
    const item = {id:newId().toLowerCase(), ...(requirements
      ? {platform:{}, minimum:{}, recommended:{}}
      : {title:{}, notes:{}, date:'', version:''})};
    change({[group]:[...items, item]});
  }

  return <section className="editor-stack">
    <h3>{requirements ? copy.gameRequirements : copy.gameUpdates}</h3>
    {items.map(item => <details className="editor-section" key={item.id}>
      <summary>{local(requirements ? item.platform : item.title) || copy.untitled}</summary>
      <div className="editor-stack">
        {requirements ? <>
          <LocalField label={copy.gamePlatform} value={item.platform} change={platform => edit(item.id, {platform})} />
          <div className="editor-row">
            {['minimum', 'recommended'].map(tier => <div className="editor-stack" key={tier}>
              <h4>{copy[tier === 'minimum' ? 'gameMinimum' : 'gameRecommended']}</h4>
              {requirementFields.map(field => <LocalField key={field}
                label={copy['gameSpec' + field[0].toUpperCase() + field.slice(1)]}
                value={item[tier]?.[field]} multiline={field === 'notes'}
                change={amount => edit(item.id, {[tier]:{...item[tier], [field]:amount}})} />)}
            </div>)}
          </div>
        </> : <>
          <LocalField label={copy.gameUpdateTitle} value={item.title} change={title => edit(item.id, {title})} />
          <div className="editor-row">
            <Field label={copy.date}>
              <input type="date" value={item.date} onChange={event => edit(item.id, {date:event.target.value})} />
            </Field>
            <Field label={copy.gameVersion}>
              <input dir="ltr" maxLength={40} value={item.version} onChange={event => edit(item.id, {version:event.target.value})} />
            </Field>
          </div>
          <LocalField label={copy.gameUpdateNotes} value={item.notes} multiline change={notes => edit(item.id, {notes})} />
        </>}
        <button type="button" className="button button-outline" onClick={() => change({[group]:items.filter(row => row.id !== item.id)})}>
          {copy.delete}
        </button>
      </div>
    </details>)}
    <button type="button" className="button button-secondary" disabled={items.length >= gameLimits[group]} onClick={add}>
      {requirements ? copy.gameAddRequirement : copy.gameAddUpdate}
    </button>
  </section>;
}

export default function GameSettings({ entry, group, edit }) {
  const { copy, local, site } = useEditor();
  const active = isGameEntry(entry, group);
  const details = entry.gameDetails || {status:'development'};
  const update = (transform, asset) => edit(current => ({
    ...current, gameDetails:transform(current.gameDetails || {status:'development'})
  }), asset);
  const change = fields => update(current => ({...current, ...fields}));
  const engines = (site.toolCatalog || []).filter(tool => tool.kind === 'software');
  const currentEngine = details.engine || '';
  if (!active && group !== 'projects') return null;
  return <details className="editor-section">
    <summary>{copy.gameDetails}</summary>
    <div className="editor-stack">
      {group === 'projects' && <CheckField label={copy.useGameLayout} checked={active} change={enabled => change({enabled})} />}
      {active && <>
        <SelectField label={copy.gameStatus} value={details.status}
          options={gameStatuses.map(status => ({value:status, label:copy[gameStatusKeys[status]]}))}
          change={status => change({status})} />
        <div className="editor-row">
          <LocalField label={copy.gamePlatforms} value={details.platforms} change={platforms => change({platforms})} />
          <LocalField label={copy.gameGenres} value={details.genres} change={genres => change({genres})} />
        </div>
        <div className="editor-row">
          <Field label={copy.gameReleaseDate}>
            <input type="date" value={details.releaseDate || ''} onChange={event => change({releaseDate:event.target.value})} />
          </Field>
          {group === 'projects' && <Field label={copy.gameVersion}>
            <input dir="ltr" maxLength={40} value={details.version || ''} onChange={event => change({version:event.target.value})} />
          </Field>}
        </div>
        <SelectField label={copy.gameEngine} value={currentEngine} options={[
          {value:'', label:copy.gameEngineNone},
          ...(currentEngine && !engines.some(tool => tool.id === currentEngine) ? [{value:currentEngine, label:currentEngine}] : []),
          ...engines.map(tool => ({value:tool.id, label:local(tool.name) || tool.id}))
        ]} change={engine => change({engine})} />
        <div className="editor-row">
          {gameMetadataFields.map(key => <LocalField key={key} label={copy[gameMetadataKeys[key]]}
            value={details.metadata?.[key]} multiline={key === 'features'}
            change={value => update(current => ({...current, metadata:{...current.metadata, [key]:value}}))} />)}
        </div>
        <GameGalleryEditor items={details.media || []}
          change={(transform, asset) => update(current => ({...current, media:transform(current.media || [])}), asset)} />
        <GameList group="requirements" value={details} change={change} />
        <GameList group="updates" value={details} change={change} />
      </>}
    </div>
  </details>;
}

export function GameTeaserTarget({ target, change }) {
  const { copy, local, site } = useEditor();
  const games = site.resources.filter(item => item.published && item.kind === 'game');
  const projects = site.projects.filter(item => item.published);
  const current = gameTargetEntry(site, target) ? target.group + ':' + target.slug : target ? 'unavailable' : '';
  return <Field label={copy.gameTeaserTarget} hint={current === 'unavailable' ? copy.gameTeaserUnavailable : copy.gameTeaserTargetHint}>
    <select value={current} onChange={event => {
      const [group, slug] = event.target.value.split(':');
      change(slug ? {group, slug} : undefined);
    }}>
      {current === 'unavailable' && <option value="unavailable" disabled>{target.slug}</option>}
      <option value="">{copy.gameTeaserNoTarget}</option>
      {games.length > 0 && <optgroup label={copy.gameTeaserGameTargets}>
        {games.map(item => <option value={'resources:' + item.slug} key={item.slug}>{local(item.title) || item.slug}</option>)}
      </optgroup>}
      {projects.length > 0 && <optgroup label={copy.gameTeaserProjectTargets}>
        {projects.map(item => <option value={'projects:' + item.slug} key={item.slug}>{local(item.title) || item.slug}</option>)}
      </optgroup>}
    </select>
  </Field>;
}
