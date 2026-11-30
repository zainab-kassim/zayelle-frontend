'use client';

import { useCurrencyStore } from '@/store/currencyStore';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import AddToCartButtonPlusIcon from '@/components/shared/cart/AddToCartButtonPlusIcon';
import SoldOutTag from '@/components/ui/SoldOutTag';
import SalePrice from '@/components/ui/SalePrice';

interface ProductCardProps {
    id: number;
    image: string[];
    name: string;
    price: number;
    compareAtPrice?: number | null;
    slug: string;
    quantity?: number;
    imageHeightClassName?: string;
    imageWrapperClassName?: string;
    imageInsetClassName?: string;
    showQuickAdd?: boolean;
    nameClassName?: string;
    priceClassName?: string;
    isNew?: boolean;
}

export default function ProductCard({
    id, slug, image, name, price, compareAtPrice, quantity,
    imageHeightClassName = 'h-[190px] md:h-[330px]',
    imageWrapperClassName = 'relative pb-3 pt-6 z-0',
    imageInsetClassName = 'inset-6 sm:inset-8',
    showQuickAdd = true,
    nameClassName = 'text-[11px] md:text-[12px] tracking-[0.06em]',
    priceClassName = 'text-[13px] sm:text-[14px] md:text-[16px] lg:text-[17px]',
    isNew = false,
}: ProductCardProps) {
    const router = useRouter();
    const currency = useCurrencyStore((state) => state.currency);
    const isSoldOut = quantity !== undefined && quantity <= 0;

    return (
        <div
            className="group flex flex-col cursor-pointer"
            onClick={() => router.push(`/products/${slug}`)}
        >
            {/* Image area */}
            <div className={imageWrapperClassName}>
                <div className={`relative w-full bg-surface overflow-hidden ${imageHeightClassName}`}>
                    {/* inset keeps display size uniform despite inconsistent source padding */}
                    <div className={`absolute ${imageInsetClassName}`}>
                        <Image
                            src={image[0]}
                            alt={name}
                            fill
                            style={{ objectFit: 'contain' }}
                            sizes="(max-width: 640px) 55vw, (max-width: 1024px) 260px, 25vw"
                        />
                    </div>

                    {/* sold-out takes priority over the new-arrival badge */}
                    {isSoldOut ? (
                        <SoldOutTag />
                    ) : isNew && (
                        <span className="absolute top-2 left-2 bg-paper text-ink border border-line rounded-full px-2.5 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.08em]">
                            New
                        </span>
                    )}

                    {/* Quick-add icon */}
                    {showQuickAdd && (
                        <div onClick={(e) => e.stopPropagation()}>
                            <AddToCartButtonPlusIcon productid={id} soldOut={isSoldOut} />
                        </div>
                    )}
                </div>
            </div>

            {/* Info area */}
            <div className="pt-3 flex flex-col gap-1">
                <div className={`font-sans uppercase text-muted truncate ${nameClassName}`}>
                    {name}
                </div>
                <div className={`font-sans font-normal text-ink ${priceClassName}`}>
                    <SalePrice price={price} compareAtPrice={compareAtPrice} currency={currency} />
                </div>
            </div>
        </div>
    );
}
