import {imageUrl} from './imageUrl';
import React,{createContext,useContext,useEffect,useState,useCallback} from 'react';
import {api} from './api';
const Context=createContext();
const read=(key, fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
export const stockOf=p=>p?.variants?.length?p.variants.reduce((n,v)=>n+v.stock,0):(p?.stock||0);
export function StoreProvider({children}){
 const [store,setStore]=useState(null),[error,setError]=useState(''),[user,setUser]=useState(null),[authReady,setAuthReady]=useState(false),[products,setProducts]=useState([]);
 const [cart,setCart]=useState(()=>{const v=read('bb-cart',[]);return Array.isArray(v)?v.filter(i=>i.productId&&Number.isInteger(i.quantity)&&i.quantity>0):[];}),[wishes,setWishes]=useState(()=>read('bb-wishes',[]));
 useEffect(()=>{
   const icon=document.querySelector('link[rel="icon"]');
   if(icon && store?.settings) icon.href=imageUrl(store.settings.favicon?.trim())||'/favicon.svg';
 },[store?.settings]);
 const [toast,setToast]=useState('');
 const notify=useCallback(msg=>setToast(msg),[]);
 const refresh=useCallback(async()=>{try{const [s,p]=await Promise.all([api('/store'),api('/products?limit=100')]);setStore(s);setProducts(p.products);setError('');}catch(e){setError(e.message);}},[]);
 useEffect(()=>{refresh();api('/auth/me').then(r=>setUser(r.user)).catch(()=>{}).finally(()=>setAuthReady(true));},[refresh]);
 useEffect(()=>{localStorage.setItem('bb-cart',JSON.stringify(cart));},[cart]);
 useEffect(()=>{localStorage.setItem('bb-wishes',JSON.stringify(wishes));},[wishes]);
 useEffect(()=>{if(user)api('/account/wishlist').then(r=>setWishes(w=>[...new Set([...w,...r.ids])])).catch(e=>notify(e.message));},[user?.id]);
 useEffect(()=>{if(user)api('/account/wishlist',{method:'PUT',body:{ids:wishes}}).catch(()=>{});},[wishes]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t);},[toast]);
 /** Adds to the bag. Returns 'added', 'options' (product has options: choose on its page) or 'stock' (not enough left). */
 function add(p,quantity=1,variantId='',selectedImage=''){
  const v=p.variants?.find(v=>v.id===variantId);
  if(p.variants?.length&&!v)return 'options';
  const image=selectedImage||p.images?.[0]||'';const key=p.id+':'+variantId+':'+image;
  const old=cart.find(i=>i.key===key);
  if((old?.quantity||0)+quantity>(v?.stock??p.stock))return 'stock';
  setCart(current=>{const item=current.find(i=>i.key===key);return item?current.map(i=>i.key===key?{...i,quantity:i.quantity+quantity}:i):[...current,{key,productId:p.id,slug:p.slug,variantId,variantName:v?.name||'',name:p.name,nameBn:p.nameBn||'',price:v?.price??p.price,image,selectedImage:image,type:p.type,quantity}];});
  return 'added';
 }
 function updateQuantity(key,n){setCart(items=>n<=0?items.filter(i=>i.key!==key):items.map(i=>i.key===key?{...i,quantity:Math.min(99,n)}:i));}
 function toggleWish(id){setWishes(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);}
 async function logout(){await api('/auth/logout',{method:'POST'});setUser(null);}
 const bagCount=cart.reduce((s,i)=>s+i.quantity,0);
 return <Context.Provider value={{store,error,refresh,products,user,setUser,authReady,logout,cart,setCart,add,updateQuantity,bagCount,wishes,toggleWish,notify}}>{children}{toast&&<div className="bb-toast" role="status">{toast}</div>}</Context.Provider>;
}
export const useStore=()=>useContext(Context);
