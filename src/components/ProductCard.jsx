import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { localized } from '../utils/content.js';
export default function ProductCard({ product }) {
  const { lang, t } = useLanguage();
  return <article className="product-card">
    <Link className="product-media" to={`/store/${product.slug}`}>
      {product.coverImage ? <img src={product.coverImage} alt={localized(product.title,lang)} loading="lazy" /> : <div className="media-placeholder media-store"><span>BARDI<span className="brand-dev">DEV</span> / RESOURCE</span><b>{product.type === 'free' ? 'FREE' : 'DIGITAL'}</b></div>}
      <span className="product-type">{product.type === 'free' ? t.free : t.paid}</span>
    </Link>
    <div className="product-card-body"><p className="card-kicker">{product.category || 'RESOURCE'}</p><h3><Link to={`/store/${product.slug}`}>{localized(product.title,lang)}</Link></h3><p>{localized(product.excerpt,lang)}</p><div className="product-card-bottom"><strong>{product.type === 'free' ? t.free : (product.price != null ? `${product.price} ${product.currency || ''}` : t.paid)}</strong><Link className="inline-link" to={`/store/${product.slug}`}>{t.viewProduct} ↗</Link></div></div>
  </article>;
}
