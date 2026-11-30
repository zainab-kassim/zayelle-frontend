import { Measurements } from "@/types/cart";

// measurements each product needs. Keep in sync with the backend cart.controller.ts
const MEASUREMENTS_BY_SLUG: Record<string, (keyof Measurements)[]> = {
  "zayelle-rosette-fringe-skirt": ["waist", "hip"],
  "zayelle-luxe-weave": ["length"],
  "zayelle-luxe-weave-1": ["length"],
};

export function requiredMeasurements(product: {
  slug: string;
  collections?: { slug?: string } | null;
}): (keyof Measurements)[] {
  if (MEASUREMENTS_BY_SLUG[product.slug]) return MEASUREMENTS_BY_SLUG[product.slug];
  if (product.collections?.slug === "floreal-collection") return ["bust", "waist", "hip", "length"];
  return [];
}
