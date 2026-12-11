import { avatarPath } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';
import VideoEmbed from './VideoEmbed.jsx';

export function ContentTitle({ entry, level = 'h1', className = '' }) {
  const { text } = useLanguage();
  const Heading = level;
  const eyebrow = text(entry.eyebrow);
  const accent = text(entry.accent);
  const description = text(entry.description);
  return <header className={'content-title ' + className} data-align={entry.align}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <Heading>{text(entry.title)}{accent && <><br /><em>{accent}</em></>}</Heading>
    {description && <p className="page-description">{description}</p>}
  </header>;
}

export function ContentHeader({ entry, profile = false }) {
  if (!entry.cover?.src) return <ContentTitle entry={entry} className="page-intro" />;
  const portrait = profile && entry.cover.src === avatarPath;
  return <div className={'content-header' + (profile ? ' profile-header' : '')} data-title-position={entry.titlePosition}>
    <ContentTitle entry={entry} className="page-intro" />
    <Media image={entry.cover} className={portrait ? 'hero-portrait' : ''} interactive={profile} eager />
  </div>;
}

function Block({ block }) {
  const { text } = useLanguage();
  switch (block.type) {
    case 'heading':
      return <h2>{text(block.text)}</h2>;
    case 'text':
      return <p className="readable-text">{text(block.text)}</p>;
    case 'image':
      return <figure className="content-figure">
        <Media image={block.image} />
        {text(block.caption) && <figcaption>{text(block.caption)}</figcaption>}
      </figure>;
    case 'video':
      return <VideoEmbed block={block} />;
    case 'link':
      return block.link.url.startsWith('https://') && <a className="button button-secondary"
        href={block.link.url} target="_blank" rel="noopener noreferrer">
        {text(block.link.label)} <span aria-hidden="true">↗</span>
      </a>;
    default:
      return null;
  }
}

export function ContentBlocks({ blocks, renderSection }) {
  if (!blocks.length) return null;
  return <div className="content-blocks">
    {blocks.map(block => block.type === 'section'
      ? <div className="collection-block" key={block.id}>{renderSection?.(block.section)}</div>
      : <div className="content-block" data-width={block.width} data-align={block.align} key={block.id}>
          <Block block={block} />
        </div>
    )}
  </div>;
}
