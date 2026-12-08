import { API_ORIGIN } from './api';

const CLOUDINARY_UPLOAD_PATH='/image/upload/';
export const imageUrl = source => typeof source === 'string' && source.startsWith('/uploads/')
  ? `${API_ORIGIN}${source}`
  : source;

export const optimizedImageUrl=(source,{width,quality='auto:eco'}={})=>{if(typeof source!=='string'||!source.includes('res.cloudinary.com')||!source.includes(CLOUDINARY_UPLOAD_PATH))return imageUrl(source);const[prefix,assetPath]=source.split(CLOUDINARY_UPLOAD_PATH);const transforms=['f_auto',`q_${quality}`,width?`w_${Math.round(width)}`:'',width?'c_limit':''].filter(Boolean).join(',');return `${prefix}${CLOUDINARY_UPLOAD_PATH}${transforms}/${assetPath}`;};
