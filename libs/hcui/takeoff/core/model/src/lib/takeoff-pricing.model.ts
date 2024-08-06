import { PriceOrigin } from "@hcworkspace/takeoff/estimate/model";

export interface TakeoffPricing {
  price: number;
  priceQuantity: number;
  priceTotal: number;
  priceOrigin?: PriceOrigin
  discountMultiplier?: number;
}
