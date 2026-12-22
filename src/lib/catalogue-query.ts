export type Query = Record<string, string | string[] | undefined>;

export function catalogueOptions(query: Query, category?: string) {
  const get = (key: string) => typeof query[key] === "string" ? query[key] as string : "";
  function numberParam(value: string) {
    if (!value.trim()) return undefined;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 21474836 ? n : undefined;
  }
  return {
    q: get("q").trim().slice(0, 200), category: category || get("category") || undefined,
    min: numberParam(get("min")), max: numberParam(get("max")),
    available: get("available") === "1", sort: get("sort"),
    page: Math.min(1000000, numberParam(get("page")) || 1),
    vendor: get("vendor") || undefined
  };
}
