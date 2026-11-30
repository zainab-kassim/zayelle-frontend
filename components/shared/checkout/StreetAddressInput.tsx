"use client";

import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { INPUT_CLASS, LABEL_CLASS } from "@/components/forms/auth/fieldStyles";
import {
  fetchAddress, fetchSuggestions, newSessionToken, placesEnabled,
  PlaceAddress, PlaceSuggestion,
} from "@/lib/placesAutocomplete";

interface StreetAddressInputProps {
  value: string;
  country?: string;
  onChange: (value: string) => void;
  onSelect: (address: PlaceAddress) => void;
}

const MIN_CHARS = 3;
const DEBOUNCE_MS = 250;

export default function StreetAddressInput({
  value, country, onChange, onSelect,
}: StreetAddressInputProps) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  // only search while the user is typing, not when a pick fills the field
  const [query, setQuery] = useState<string | null>(null);
  const sessionToken = useRef(newSessionToken());
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!placesEnabled || query === null || query.trim().length < MIN_CHARS) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchSuggestions(query, sessionToken.current, country, controller.signal)
        .then((results) => {
          setSuggestions(results);
          setHighlightedIndex(-1);
          setOpen(results.length > 0);
        })
        .catch(() => {}); // aborted by a newer keystroke, or offline
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, country]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = async (suggestion: PlaceSuggestion) => {
    setOpen(false);
    setQuery(null);
    setSuggestions([]);
    const address = await fetchAddress(suggestion, sessionToken.current);
    sessionToken.current = newSessionToken();
    if (address) onSelect(address);
    else onChange(suggestion.mainText);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((i) => Math.min(i + 1, suggestions.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
          e.preventDefault();
          select(suggestions[highlightedIndex]);
        }
        break;
      case "Escape":
        setOpen(false);
        break;
    }
  };

  return (
    <div className="flex flex-col gap-1.5 relative" ref={wrapperRef}>
      <label htmlFor="street" className={LABEL_CLASS}>
        Street Address
      </label>
      <input
        id="street"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        placeholder={placesEnabled ? "Start typing your address" : "123 Main Street, Apt 4B"}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setQuery(e.target.value);
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onKeyDown={handleKeyDown}
        autoComplete={placesEnabled ? "off" : "street-address"}
        className={INPUT_CLASS}
      />

      {open && suggestions.length > 0 && (
        <div
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1 bg-paper border border-line rounded-lg shadow-[0_12px_28px_rgba(23,23,26,0.1)] z-30 overflow-hidden"
        >
          {suggestions.map((s, idx) => (
            <div
              key={s.placeId}
              role="option"
              aria-selected={idx === highlightedIndex}
              onMouseDown={(e) => {
                e.preventDefault(); // keep focus so the click lands
                select(s);
              }}
              onMouseEnter={() => setHighlightedIndex(idx)}
              className={`px-4 py-2.5 font-sans text-[12px] cursor-pointer transition-colors duration-200 ${
                idx === highlightedIndex ? "bg-surface text-ink" : "text-muted hover:bg-surface"
              }`}
            >
              <span className="text-ink">{s.mainText}</span>
              {s.secondaryText && <span className="ml-1.5">{s.secondaryText}</span>}
            </div>
          ))}
          {/* attribution Google requires when showing Places results without a map */}
          <div className="px-4 py-1.5 border-t border-line font-sans text-[10px] text-muted text-right">
            Powered by Google
          </div>
        </div>
      )}
    </div>
  );
}
