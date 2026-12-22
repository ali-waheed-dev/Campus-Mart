import { notFound } from "next/navigation";
import { Catalogue } from "@/components/catalogue";
import { cachedPublicCategory } from "@/lib/public-marketplace-cache";

export const revalidate = 60;
export async function generateStaticParams() { return []; }

export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const category = await cachedPublicCategory(path.join("/"));
  if (!category) notFound();
  return <Catalogue category={category.path} heading={category.name}/>;
}
