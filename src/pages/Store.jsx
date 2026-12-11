import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { products } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Meta from '../components/Meta.jsx';
export default function Store(){const {t}=useLanguage();const [filter,setFilter]=useState('all');const items=products.filter(p=>p.published);const visible=items.filter(p=>filter==='all'||p.type===filter);return <main className="wrap-wide interior-page"><Meta title={t.navStore} description={t.storeText}/><div className="page-intro"><p className="eyebrow">{t.storeEyebrow}</p><h1>{t.storeTitle}</h1><p>{t.storeText}</p></div>{items.length>0&&<div className="filter-bar"><button className={filter==='all'?'filter-chip active':'filter-chip'} onClick={()=>setFilter('all')}>{t.all}</button><button className={filter==='free'?'filter-chip active':'filter-chip'} onClick={()=>setFilter('free')}>{t.free}</button><button className={filter==='paid'?'filter-chip active':'filter-chip'} onClick={()=>setFilter('paid')}>{t.paid}</button></div>}{visible.length?<div className="product-grid product-grid-page">{visible.map(product=><ProductCard key={product.slug} product={product}/>)}</div>:<EmptyState index="S / 000" title={t.noProducts} description={t.noProductsText}/>}<div className="page-back"><Link className="inline-link" to="/">← {t.backHome}</Link></div></main>}
