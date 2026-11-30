import { Measurements } from "@/types/cart";

// made-to-measure pieces and the measurements each one needs — keep in sync
// with requiredMeasurements() in the backend's cart.controller.ts.
// Floreal needs all three; skirts only sit on the waist and hips
const WAIST_HIP_ONLY = ["zayelle-rosette-fringe-skirt"];

export function requiredMeasurements(product: {
  slug: string;
  collections?: { slug?: string } | null;
}): (keyof Measurements)[] {
  if (WAIST_HIP_ONLY.includes(product.slug)) return ["waist", "hip"];
  if (product.collections?.slug === "floreal-collection") return ["bust", "waist", "hip"];
  return [];
}
