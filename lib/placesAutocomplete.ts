// Google Places API (New), called straight from the browser. The key is a
// public one locked to byzayelle.com via HTTP-referrer restrictions in Google
// Cloud, so it's safe in NEXT_PUBLIC_*. Without it set, the street field just
// behaves like a plain input.
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_PLACES_KEY;
const BASE = "https://places.googleapis.com/v1";

export const placesEnabled = Boolean(API_KEY);

// Google's region codes for the countries we ship to
const COUNTRY_TO_REGION: Record<string, string> = {
  "Canada": "ca",
  "United States": "us",
  "United Kingdom": "gb",
  "Nigeria": "ng",
};
const REGION_TO_COUNTRY = Object.fromEntries(
  Object.entries(COUNTRY_TO_REGION).map(([name, code]) => [code, name]),
);

export interface PlaceSuggestion {
  placeId: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceAddress {
  street: string;
  apt: string;
  city: string;
  province: string;
  postalCode: string;
  country: string; // one of our shipping countries, or "" if outside them
}

// one token per typing session, shared by the autocomplete calls and the
// details call that ends it, so Google bills the whole thing as one lookup
export function newSessionToken() {
  return crypto.randomUUID();
}

export async function fetchSuggestions(
  input: string,
  sessionToken: string,
  country: string | undefined,
  signal: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const regionCodes = country && COUNTRY_TO_REGION[country]
    ? [COUNTRY_TO_REGION[country]]
    : Object.values(COUNTRY_TO_REGION);

  const res = await fetch(`${BASE}/places:autocomplete`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY ?? "",
    },
    body: JSON.stringify({ input, sessionToken, includedRegionCodes: regionCodes }),
  });
  if (!res.ok) return [];

  const data = await res.json();
  type Raw = {
    placePrediction?: {
      placeId: string;
      text?: { text: string };
      structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
    };
  };
  return ((data.suggestions ?? []) as Raw[])
    .filter((s) => s.placePrediction)
    .map(({ placePrediction: p }) => ({
      placeId: p!.placeId,
      mainText: p!.structuredFormat?.mainText?.text ?? p!.text?.text ?? "",
      secondaryText: p!.structuredFormat?.secondaryText?.text ?? "",
    }));
}

export async function fetchAddress(
  suggestion: PlaceSuggestion,
  sessionToken: string,
): Promise<PlaceAddress | null> {
  const res = await fetch(
    `${BASE}/places/${suggestion.placeId}?sessionToken=${sessionToken}`,
    {
      headers: {
        "X-Goog-Api-Key": API_KEY ?? "",
        "X-Goog-FieldMask": "addressComponents",
      },
    },
  );
  if (!res.ok) return null;

  const data = await res.json();
  const components: { longText: string; shortText: string; types: string[] }[] =
    data.addressComponents ?? [];
  const get = (type: string) => components.find((c) => c.types.includes(type));

  const street = [get("street_number")?.longText, get("route")?.longText]
    .filter(Boolean)
    .join(" ");

  return {
    // Nigerian addresses often come back with no street number/route, so
    // fall back to the suggestion's own first line
    street: street || get("premise")?.longText || suggestion.mainText,
    apt: get("subpremise")?.longText ?? "",
    // UK uses postal_town; Nigeria sometimes only has the LGA (level 2)
    city:
      get("locality")?.longText ??
      get("postal_town")?.longText ??
      get("sublocality_level_1")?.longText ??
      get("administrative_area_level_2")?.longText ??
      "",
    province: get("administrative_area_level_1")?.longText ?? "",
    postalCode: get("postal_code")?.longText ?? "",
    country: REGION_TO_COUNTRY[get("country")?.shortText.toLowerCase() ?? ""] ?? "",
  };
}
