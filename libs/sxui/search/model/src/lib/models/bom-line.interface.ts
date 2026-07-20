import { CrossReference } from '@hcworkspace/sxui/procurement-projects/model';

export interface BomLineInterface {
  Description: string;
  Catalog: string;
  ManufacturerName: string;
  PriceQuantity: number;
  ProductType: string;
  Size: string;
  CrossReferences: CrossReference[];
}
