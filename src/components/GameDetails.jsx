import { useId } from 'react';
import { Link } from 'react-router-dom';
import { formattingLocale } from '../../shared/localization.js';
import { gameMetadataFields, gameMetadataKeys, gameStatusKeys, requirementFields } from '../../shared/game-details.js';
import { downloadPath, httpsUrl } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { ContentBlocks, ContentTitle } from './ContentLayout.jsx';
import GameGallery, { availableGameMedia } from './GameGallery.jsx';
import PortfolioDetails, { SoftwareMark } from './PortfolioDetails.jsx';
import { renderSection } from './SiteSections.jsx';
import StoreLinks from './StoreLinks.jsx';
import './game-details.css';

function GameDate({ date }) {
  const { lang } = useLanguage();
  const day = new Date(date + 'T12:00:00Z');
  if (Number.isNaN(day.getTime())) return null;
  const format = new Intl.DateTimeFormat(formattingLocale(lang), {dateStyle:'long', timeZone:'UTC'});
  return <time dateTime={date}>{format.format(day)}</time>;
}

function Specifications({ entries }) {
  const { t, text } = useLanguage();
  const heading = useId();
  if (!entries.length) return null;
  return <section className="game-section" aria-labelledby={heading}>
    <h2 id={heading}>{t.gameRequirements}</h2>
    <div className="game-specs">
      {entries.map(item => <article className="game-platform" key={item.id}>
        <h3>{text(item.platform)}</h3>
        <div className="game-spec-tiers">
          {['minimum', 'recommended'].map(tier => {
            const found = requirementFields.map(key => [key, text(item[tier]?.[key])]).filter(([, value]) => value);
            if (!found.length) return null;
            return <div key={tier}>
              <h4>{t[tier === 'minimum' ? 'gameMinimum' : 'gameRecommended']}</h4>
              <dl className="game-facts">
                {found.map(([key, value]) => <div key={key}>
                  <dt>{t['gameSpec' + key[0].toUpperCase() + key.slice(1)]}</dt><dd><bdi>{value}</bdi></dd>
                </div>)}
              </dl>
            </div>;
          })}
        </div>
      </article>)}
    </div>
  </section>;
}

function GameUpdates({ entries }) {
  const { t, text } = useLanguage();
  const heading = useId();
  if (!entries.length) return null;
  return <section className="game-section" id="game-updates" aria-labelledby={heading}>
    <h2 id={heading}>{t.gameUpdates}</h2>
    <ol className="game-update-list">
      {entries.map(item => <li key={item.id} className="game-update">
        {(item.date || item.version) && <p className="game-update-date">
          {item.date && <GameDate date={item.date} />}
          {item.version && <bdi>{t.gameVersion} {item.version}</bdi>}
        </p>}
        <h3>{text(item.title)}</h3>
        {text(item.notes) && <p className="game-update-notes">{text(item.notes)}</p>}
      </li>)}
    </ol>
  </section>;
}

export default function GameDetails({ entry, group, selectedMedia, back }) {
  const { site, t, text } = useLanguage();
  const factsId = useId();
  const details = entry.gameDetails || {};
  const requirements = (details.requirements || []).filter(spec => ['minimum', 'recommended'].some(tier =>
    requirementFields.some(key => text(spec[tier]?.[key]))
  ));
  const updates = [...(details.updates || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const latestDate = updates.find(update => update.date)?.date;
  const version = entry.version || details.version;
  const engine = site.toolCatalog?.find(tool => tool.kind === 'software' && tool.id === details.engine);
  const media = availableGameMedia(entry.cover, details.media);
  const status = t[gameStatusKeys[details.status || 'development']];
  const facts = [
    ['gameStatus', status],
    ['gamePlatforms', text(details.platforms)],
    ['gameGenres', text(details.genres)],
    ['gameEngine', engine && <span className="game-engine-tag">
      {engine.icon && <SoftwareMark source={engine.icon} />}
      <bdi>{text(engine.name)}</bdi>
    </span>],
    ...gameMetadataFields.map(key => [gameMetadataKeys[key], text(details.metadata?.[key])]),
    ['gameReleaseDate', details.releaseDate && <GameDate date={details.releaseDate} />],
    ['gameVersion', version && <bdi>{version}</bdi>],
    ['gameLatestUpdate', latestDate && <a className="inline-link" href="#game-updates"><GameDate date={latestDate} /></a>]
  ].filter(([, value]) => value);
  const storeGame = group === 'resources';
  const hasLinks = downloadPath(entry.download) || entry.links?.some(link => httpsUrl(link.url));
  const hasFacts = facts.length > 0 || storeGame;
  const hasBlocks = Boolean(entry.blocks.length);
  const eyebrow = text(entry.eyebrow);
  return <div className="game-detail">
    <div className="game-detail-title">
      {(back || eyebrow || entry.sample) && <div className="game-title-toolbar">
        {back && <Link className="game-back" to={back.href} aria-label={t.back + ' · ' + back.label}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13 8H3m0 0 4 4M3 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{back.label}</span>
        </Link>}
        {(eyebrow || entry.sample) && <div className="game-title-meta">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {entry.sample && <span className="game-sample">{t.gameSampleNotice}</span>}
        </div>}
      </div>}
      <ContentTitle entry={{...entry, eyebrow:{}, description:{}}} />
    </div>
    <div className="game-showcase" data-facts={Boolean(hasFacts)} data-media={Boolean(media.length)}>
      <GameGallery media={media} label={text(entry.title)} selectedMedia={selectedMedia} />
      {hasFacts ? <aside className="game-summary" aria-labelledby={factsId}>
        <h2 id={factsId}>{t.gameDetails}</h2>
        {facts.length > 0 && <dl className="game-facts">
          {facts.map(([label, value]) => <div key={label}><dt>{t[label]}</dt><dd>{value}</dd></div>)}
        </dl>}
        {storeGame && <div className="game-actions">
          {hasLinks && <h3>{t.gameAvailableOn}</h3>}
          <StoreLinks entry={{...entry, version:''}} game />
        </div>}
      </aside> : null}
    </div>
    {(text(entry.description) || hasBlocks) && <section className="game-section game-overview">
      <h2>{t.gameOverview}</h2>
      {text(entry.description) && <p className="game-overview-description">{text(entry.description)}</p>}
      <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    </section>}
    <Specifications entries={requirements} />
    <GameUpdates entries={updates} />
    <PortfolioDetails entry={entry} collection={group === 'resources' ? 'games' : 'projects'} />
  </div>;
}
