export interface Product {
  id: number;
  image: string[];
  name: string;
  price: number; // API returns a number, not a string
  size_prices?: Record<string, number> | null; // per-size price override, falls back to price
  compare_at_price?: number | null; // pre-sale price, shown crossed out when on sale
  slug: string;
  size: string[];
  quantity: number; // stock on hand — 0 or less means sold out
  description: string;
  // shape varies by endpoint (sometimes only slug, sometimes only name, sometimes missing) — always guard with ?.
  collections?: {
    name?: string;
    slug?: string;
  };
}