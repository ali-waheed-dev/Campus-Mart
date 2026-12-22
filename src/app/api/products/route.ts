import { NextRequest, NextResponse } from "next/server";
import { catalogueOptions } from "@/lib/catalogue-query";
import { cachedPublicProducts } from "@/lib/public-marketplace-cache";

export async function GET(request: NextRequest) {
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await cachedPublicProducts(catalogueOptions(query, query.path?.slice(0, 255)));
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
