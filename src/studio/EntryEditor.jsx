import { isGameEntry } from '../../shared/game-details.js';
import GameSettings from './GameSettings.jsx';
import { storeKinds } from '../../shared/routes.js';
import { BlocksEditor } from './BlocksEditor.jsx';
import PortfolioEditor from './PortfolioEditor.jsx';
import { CheckField, Field, ImageField, LinkRows, LocalField, SelectField, UploadField, selectOptions, useEditor } from './fields.jsx';

export function EntryEditor({ group, entry, edit, contact = false }) {
  const { copy, local, site } = useEditor();
  const patch = fields => edit(current => ({...current, ...fields}));
  return <div className="editor-stack">
    <div className="editor-section editor-stack">
      {group !== 'pages' && <>
        <Field label={copy.slug} hint={copy.slugHint}><input dir="ltr" value={entry.slug} onChange={event => patch({slug:event.target.value})} /></Field>
        <CheckField label={copy.published} checked={entry.published} change={published => patch({published})} />
        {group !== 'categories' && <>
          <CheckField label={copy[group === 'projects' ? 'featured' : 'featuredCollection']}
            checked={Boolean(entry.featured)} change={featured => patch({featured})} />
          {entry.featured && <p className="editor-hint">{copy.featuredLimitHint}</p>}
        </>}
      </>}
      {group === 'projects' && <>
        <SelectField label={copy.category} value={entry.category} options={[
          {value:'', label:copy.chooseCategory},
          ...site.categories.map(item => ({value:item.slug, label:local(item.title) || item.slug}))
        ]} change={category => patch({category})} />
        <CheckField label={copy.portfolioFeatured} checked={entry.portfolioFeatured ?? entry.featured}
          change={portfolioFeatured => patch({portfolioFeatured})} />
        <CheckField label={copy.sample} checked={entry.sample} change={sample => patch({sample})} />
        <Field label={copy.year}><input dir="ltr" value={entry.year} onChange={event => patch({year:event.target.value})} /></Field>
      </>}
      {group === 'articles' && <>
        <div className="editor-row">
          <Field label={copy.date}><input type="date" value={entry.date} onChange={event => patch({date:event.target.value})} /></Field>
          <Field label={copy.readingTime}><input type="number" min={0} max={240} value={entry.readingTime}
            onChange={event => patch({readingTime:Number(event.target.value)})} /></Field>
        </div>
        <CheckField label={copy.sampleArticle} checked={Boolean(entry.sample)} change={sample => patch({sample})} />
      </>}
      {group === 'resources' && <>
        <SelectField label={copy.storeKind} value={entry.kind || 'tool'} options={selectOptions(storeKinds, copy)}
          change={kind => patch({kind})} />
        <CheckField label={entry.kind === 'game' ? copy.sample : copy.sampleDownload} checked={Boolean(entry.sample)} change={sample => patch({sample})} />
        <Field label={copy.version}><input dir="ltr" value={entry.version} onChange={event => patch({version:event.target.value})} /></Field>
      </>}
      <div className="editor-row">
        <LocalField label={copy.title} value={entry.title} change={title => patch({title})} />
        <LocalField label={copy.accent} value={entry.accent} change={accent => patch({accent})} />
      </div>
      <LocalField label={copy.eyebrow} value={entry.eyebrow} change={eyebrow => patch({eyebrow})} />
      <LocalField label={copy.description} value={entry.description} multiline change={description => patch({description})} />
      {group === 'categories' && <SelectField label={copy.galleryLayout} value={entry.galleryLayout || 'slides'}
        options={selectOptions(['slides','grid'], copy)} change={galleryLayout => patch({galleryLayout})} />}
      {group === 'categories' && <LocalField label={copy.categoryPractice} hint={copy.categoryPracticeHint}
        value={entry.practice} multiline change={practice => patch({practice})} />}
      {(group === 'articles' || group === 'resources') &&
        <LocalField label={copy.topic} value={entry.topic} change={topic => patch({topic})} />}
      {group === 'pages' && <LocalField label={copy.emptyText} value={entry.emptyText} change={emptyText => patch({emptyText})} />}
      <div className="editor-row">
        <SelectField label={copy.alignment} value={entry.align} options={selectOptions(['start','center','end'],copy)} change={align => patch({align})} />
        {!contact && !isGameEntry(entry, group) && <SelectField label={copy.titlePosition} value={entry.titlePosition} options={selectOptions(['above','below','overlay'],copy)} change={titlePosition => patch({titlePosition})} />}
      </div>
    </div>
    <GameSettings entry={entry} group={group} edit={edit} />
    {group === 'resources' && <details className="editor-section">
      <summary>{copy.storeLinks}</summary>
      <div className="editor-stack">
        <p className="editor-hint">{copy.storeLinksHint}</p>
        <Field label={copy.download}><input dir="ltr" value={entry.download} onChange={event => patch({download:event.target.value})} /></Field>
        <UploadField path={entry.download} kind="zip" ready={(download, asset) => edit(current => ({...current, download}), asset)} />
        <LinkRows items={entry.links || []} change={links => patch({links})} store />
      </div>
    </details>}
    {group !== 'pages' && <PortfolioEditor entry={entry} edit={edit} />}
    <details className="editor-section">
      <summary>{contact ? copy.contactImage : copy.cover}</summary>
      {contact && <p className="editor-hint">{copy.contactImageHint}</p>}
      <ImageField value={entry.cover} optional label={contact ? copy.contactImage : undefined} change={(update, asset) => edit(current => ({...current, cover:update(current.cover)}), asset)} />
    </details>
    <div className="editor-section">
      <BlocksEditor blocks={entry.blocks} change={(update, asset) => edit(current => ({...current, blocks:update(current.blocks)}), asset)} />
    </div>
  </div>;
}
