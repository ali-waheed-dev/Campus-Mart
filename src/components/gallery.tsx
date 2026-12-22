"use client";
import { useState } from "react";
import { ProductImage } from "./visual";
export function Gallery({src,alt,detail,images}:{src:string;alt:string;detail?:string;images?:string[]}){
 const [selected,setSelected]=useState(0);
 const views=[...new Set([src,...(images||[]),...(detail?[detail]:[])])];
 return <div><div className="detail-image"><ProductImage src={views[selected]||src} alt={alt+" · image "+(selected+1)} priority/></div>
 {views.length>1&&<div className="gallery-thumbs">{views.map((s,i)=><button key={s} className={i===selected?"selected":""} aria-label={"View product image "+(i+1)} aria-pressed={i===selected} onClick={()=>setSelected(i)}><ProductImage src={s} alt=""/></button>)}</div>}</div>
}
