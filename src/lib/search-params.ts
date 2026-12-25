export type SearchParamsRecord = Record<string, string | string[] | undefined>;

/** Search params as provided to a Next.js page component. */
export type SearchParamsPromise = Promise<SearchParamsRecord>;

/** First value of a URL search parameter (`string | string[] | undefined`). */
export function firstSearchParamValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
