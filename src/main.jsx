import React,{Suspense,lazy,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Outlet,useLocation} from 'react-router-dom';
import {StoreProvider,useStore} from './context';
import {LangProvider,useLang} from './i18n';
import MarketingIntegrations from './MarketingIntegrations';
import {Header,Footer,Spinner} from './shop/ui';
import Home from './Home';
import {Shop,ProductDetail,GiftBox,Wishlist,Bag,Checkout,OrderSuccess,Track,Account,StaticPage,NotFound} from './StorePages';
import './shop/shop.css';
const Admin=lazy(()=>import('./admin/Admin'));
class ErrorBoundary extends React.Component{state={error:null};static getDerivedStateFromError(error){return {error};}render(){return this.state.error?<div className="bb"><div className="wrap page"><h1>Something went wrong.</h1><p>Please reload the page to try again.</p><button className="btn btn-brand" onClick={()=>location.reload()}>Reload</button></div></div>:this.props.children;}}
function Scroll(){
 const{pathname,hash}=useLocation();
 useEffect(()=>{
  if(hash){const id=hash.slice(1);let tries=0;const find=()=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth'});else if(tries++<20)setTimeout(find,100);};find();return;}
  window.scrollTo(0,0);
  document.title=pathname.startsWith('/admin')?'Store admin · Beauty & Baby':'Beauty & Baby — Toys that make little ones smile';
 },[pathname,hash]);
 return null;
}
function StoreLayout(){
 const{store,error,refresh}=useStore();const{t}=useLang();
 if(!store)return <div className="bb">{error?<div className="wrap page"><div className="problem" role="alert">{error}</div><button className="btn btn-brand" onClick={refresh}>{t('common.tryAgain')}</button></div>:<Spinner/>}</div>;
 return <div className="bb"><Header/><main id="main"><Outlet/></main><Footer/></div>;
}
createRoot(document.getElementById('root')).render(<ErrorBoundary><BrowserRouter><LangProvider><StoreProvider><MarketingIntegrations/><Scroll/><Suspense fallback={<div className="bb"><Spinner/></div>}><Routes>
 <Route path="/admin/*" element={<Admin/>}/>
 <Route element={<StoreLayout/>}>
  <Route index element={<Home/>}/>
  <Route path="shop" element={<Shop/>}/>
  <Route path="product/:slug" element={<ProductDetail/>}/>
  <Route path="gift-box" element={<GiftBox/>}/>
  <Route path="wishlist" element={<Wishlist/>}/>
  <Route path="bag" element={<Bag/>}/>
  <Route path="cart" element={<Bag/>}/>
  <Route path="checkout" element={<Checkout/>}/>
  <Route path="order-success" element={<OrderSuccess/>}/>
  <Route path="track" element={<Track/>}/>
  <Route path="track-order" element={<Track/>}/>
  <Route path="account" element={<Account/>}/>
  <Route path="pages/:slug" element={<StaticPage/>}/>
  <Route path="*" element={<NotFound/>}/>
 </Route>
</Routes></Suspense></StoreProvider></LangProvider></BrowserRouter></ErrorBoundary>);
