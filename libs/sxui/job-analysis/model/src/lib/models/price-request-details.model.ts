import { AltItems } from "./alt-items.model";

export class PriceRequestDetails {
  id!: number;
  qty!: number;
  reqUpc!: number;
  reqManufacturer!: string;
  reqManufacturerCatalogCode!: string;
  alt!: number;
  resUpc!: number;
  resManufacturer!: string;
  resManufacturerCatalogCode!: string;
  description!: string;
  price!: string;
  uom!: string;
  matchStatus!: string;
  responseStatus!: string;
  altItems: AltItems[];
}
