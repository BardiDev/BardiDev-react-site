import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Work from './pages/Work.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Journal from './pages/Journal.jsx';
import ArticleDetail from './pages/ArticleDetail.jsx';
import Store from './pages/Store.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Contact from './pages/Contact.jsx';
import Support from './pages/Support.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop(){const {pathname,hash}=useLocation();useEffect(()=>{if(hash){window.setTimeout(()=>document.querySelector(hash)?.scrollIntoView({behavior:'smooth',block:'start'}),0);}else{window.scrollTo({top:0,behavior:'auto'});}},[pathname,hash]);return null;}
export default function App(){return <><ScrollToTop/><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/work" element={<Work/>}/><Route path="/work/:slug" element={<ProjectDetail/>}/><Route path="/journal" element={<Journal/>}/><Route path="/journal/:slug" element={<ArticleDetail/>}/><Route path="/store" element={<Store/>}/><Route path="/store/:slug" element={<ProductDetail/>}/><Route path="/contact" element={<Contact/>}/><Route path="/support" element={<Support/>}/><Route path="*" element={<NotFound/>}/></Routes><Footer/></>}
