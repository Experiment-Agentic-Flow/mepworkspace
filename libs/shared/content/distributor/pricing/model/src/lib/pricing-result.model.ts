import { Distributor } from "./distributor.model";

export interface PricingResult {
  id: string;
  componentInstanceId: string;
  identifier: string;
  itemDescription: string;
  size: string;
  source: string;
  quantity: number;
  uom: number;
  budget: number;
  acceptedPrice: number;
  lowestPrice: number;
  distributors: Distributor[];
}
