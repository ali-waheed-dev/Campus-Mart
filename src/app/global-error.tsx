"use client";
import "./globals.css";
export default function GlobalError({reset}:{error:Error;reset:()=>void}){return <html lang="en"><body><main className="container section"><h1>CampusMart could not load</h1><p>Please try again.</p><button className="button" onClick={reset}>Try again</button></main></body></html>}
