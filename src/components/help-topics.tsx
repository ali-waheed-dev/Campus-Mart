"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { articles } from "@/lib/help";

export function HelpTopics() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") || "";
  const list = articles.filter(article =>
    (article.title + " " + article.category).toLowerCase().includes(q.toLowerCase()));
  return <>
    <form className="catalogue-search" style={{ maxWidth: 500, marginBottom: 25 }} onSubmit={event => {
      event.preventDefault();
      const value = String(new FormData(event.currentTarget).get("q") || "").trim();
      router.push(value ? "/help?q=" + encodeURIComponent(value) : "/help");
    }}>
      <input key={q} className="field" name="q" defaultValue={q} placeholder="Search help topics" aria-label="Search help topics"/>
      <button className="button">Search</button>
    </form>
    <div className="help-list">{list.map(article => <Link key={article.slug} href={"/help/" + article.slug}>
      <span><small className="eyebrow">{article.category}</small><br/><strong>{article.title}</strong></span><ArrowRight size={18}/>
    </Link>)}</div>
    {!list.length && <div className="empty"><h3>No matching articles</h3><Link href="/help">View all topics</Link></div>}
  </>;
}
