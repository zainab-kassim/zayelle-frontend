import { formatPrice } from "@/lib/currency";

interface SalePriceProps {
  price: number;
  compareAtPrice?: number | null;
  currency: string;
  className?: string;
}

// current price, plus the crossed-out pre-sale price and % off when on sale
export default function SalePrice({ price, compareAtPrice, currency, className = "" }: SalePriceProps) {
  const onSale = Boolean(compareAtPrice && compareAtPrice > price);
  if (!onSale) return <span className={className}>{formatPrice(price, currency)}</span>;
  const percentOff = Math.round((1 - price / compareAtPrice!) * 100);
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <span className="text-red-700">{formatPrice(price, currency)}</span>
      <s className="text-muted/70 text-[0.85em]">{formatPrice(compareAtPrice!, currency)}</s>
      <span className="font-sans text-red-700 uppercase tracking-[0.08em] text-[10px] sm:text-[11px] self-center">
        {percentOff}% off
      </span>
    </span>
  );
}
