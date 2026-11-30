export interface Measurements {
  // which ones a piece needs depends on the product — see lib/measurements.ts
  bust?: number;
  waist?: number;
  hip?: number;
  length?: number;
}

export interface AddToCartPayload {
  productid: number;
  quantity: number;
  size: string;
  measurements?: Measurements;
}

export interface CartProduct {
  name: string;
  slug: string;
  image: string[];
  color?: string;
  description: string;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product: CartProduct;
  quantity: number;
  size: string;
  price: number;
  unitprice: number;
  created_at: string;
  measurements?: Measurements | null;
}
