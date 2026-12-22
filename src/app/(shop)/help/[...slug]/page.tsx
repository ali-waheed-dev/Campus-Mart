import { notFound } from "next/navigation";
import { articles } from "@/lib/help";
import { Breadcrumbs } from "@/components/ui";

export const dynamic = "error";
export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(article => ({ slug: [article.slug] }));
}
export default async function HelpArticle({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const article = slug.length === 1 ? articles.find(item => item.slug === slug[0]) : undefined;
  if (!article) notFound();
  return <div className="container page">
    <Breadcrumbs items={[{ label: "Help centre", href: "/help" }, { label: article.title }]}/>
    <article className="panel"><div className="eyebrow">{article.category}</div>
      <h1 style={{ fontSize: 38 }}>{article.title}</h1>
      <p style={{ marginTop: 16, maxWidth: 700 }}>{article.body}</p>
    </article>
  </div>;
}
