import { CrossReference } from './cross-reference-model';

export interface BomLineInterface {
  Description: string;
  Catalog: string;
  ManufacturerName: string;
  PriceQuantity: number;
  ProductType: string;
  Size: string;
  CrossReferences: CrossReference[];
}
