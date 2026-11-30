// pre-order ship dates, default for anything not listed
const SHIP_DATE_BY_SLUG: Record<string, string> = {
  "zayelle-rosette-fringe-skirt": "December 20",
};

export const DEFAULT_SHIP_DATE = "December 27";

export function shipDateFor(slug: string): string {
  return SHIP_DATE_BY_SLUG[slug] ?? DEFAULT_SHIP_DATE;
}

// latest ship date of the items in an order, in the order's year
export function orderShipDate(slugs: string[], orderDate: string): Date {
  const year = new Date(orderDate).getFullYear();
  const dates = (slugs.length ? slugs : [""]).map(
    (slug) => new Date(`${shipDateFor(slug)}, ${year}`),
  );
  return new Date(Math.max(...dates.map((d) => d.getTime())));
}
