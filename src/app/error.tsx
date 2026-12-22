"use client";
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
  return <div className="container section"><div className="empty">
    <h2>Something went wrong</h2>
    <p>Please try loading this page again.</p>
    <button className="button" onClick={reset}>Try again</button>
  </div></div>;
}
