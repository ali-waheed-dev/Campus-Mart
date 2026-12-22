import { Suspense } from "react";
import Link from "next/link";
import { articles } from "@/lib/help";
import { Breadcrumbs } from "@/components/ui";
import { HelpTopics } from "@/components/help-topics";

export const dynamic = "error";

export default function HelpPage() {
  return <div className="container page">
    <Breadcrumbs items={[{ label: "Help centre" }]}/>
    <div className="page-title"><div className="eyebrow">SUPPORT</div>
      <h1>How can we help?</h1><p>Guides for buying and selling on campus.</p></div>
    <Suspense fallback={<div className="help-list">{articles.map(article => <Link key={article.slug} href={"/help/" + article.slug}><span><small className="eyebrow">{article.category}</small><br/><strong>{article.title}</strong></span></Link>)}</div>}><HelpTopics/></Suspense>
  </div>;
}
