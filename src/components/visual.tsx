"use client";
import Image from "next/image";
import { useState } from "react";
function ImageFallback(){return <span className="image-fallback" role="img" aria-label="Marketplace item illustration"><svg width="120" height="100" viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="88" rx="49" ry="6" fill="#b7c5dc"/><path d="M20 62 72 48 104 61 52 78Z" fill="#6886bf"/><path d="M20 62v13l32 15 52-16V61L52 78Z" fill="#4165a4"/><path d="m25 43 51-14 29 13-51 17Z" fill="#8aaf9c"/><path d="M25 43v13l29 15 51-16V42L54 59Z" fill="#447c67"/><path d="m30 23 47-13 25 13-48 15Z" fill="#e5bd83"/><path d="M30 23v12l24 15 48-15V23L54 38Z" fill="#bd8950"/></svg></span>}
export function ProductImage({src,alt,priority=false}:{src:string;alt:string;priority?:boolean}){
 const [failed,setFailed]=useState(false);
 return failed?<ImageFallback/>:<Image src={src} alt={alt} fill sizes="(max-width: 640px) 50vw, (max-width: 1000px) 33vw, 25vw" priority={priority} onError={()=>setFailed(true)} className="cover"/>;
}
