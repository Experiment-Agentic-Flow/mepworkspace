import { IdentifierSource } from './identifier-source-enum';

export interface PricingItem {
  budget: number;
  identifier: string;
  itemDescription: string;
  quantity: number;
  size: string;
  source: IdentifierSource;
  uom: number;
  componentInstanceId?: string;
}
