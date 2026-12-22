import { NextResponse } from "next/server";
import { database } from "@/lib/db";

export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "no-store" };
  if (!id || id.length > 100) return NextResponse.json({ available: false }, { status: 404, headers });
  try {
    const product = await database().product.findFirst({
      where: { id, status: "PUBLISHED", vendor: { status: "APPROVED" } },
      select: { stock: true }
    });
    if (!product) return NextResponse.json({ available: false }, { status: 404, headers });
    return NextResponse.json({ available: true, stock: product.stock }, { headers });
  } catch {
    return NextResponse.json({ available: false }, { status: 503, headers });
  }
}
