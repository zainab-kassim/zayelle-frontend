// pre-order ship dates. Anything not listed ships on the default date
const SHIP_DATE_BY_SLUG: Record<string, string> = {
  "zayelle-rosette-fringe-skirt": "December 20",
};

export const DEFAULT_SHIP_DATE = "December 27";

export function shipDateFor(slug: string): string {
  return SHIP_DATE_BY_SLUG[slug] ?? DEFAULT_SHIP_DATE;
}
