import { Measurements } from "@/types/cart";

// made-to-measure pieces and the measurements each one needs — keep in sync
// with requiredMeasurements() in the backend's cart.controller.ts.
// Floreal needs bust, waist, hip and length; skirts only sit on the waist and hips;
// Luxe Weave is cut to length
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
