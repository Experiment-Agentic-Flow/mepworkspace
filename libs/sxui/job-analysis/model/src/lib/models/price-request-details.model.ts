import { AltItem } from './alt-item.model';

export class PriceRequestDetails {
  jobId!: string;
  id!: number;
  qty!: number;
  reqUpc!: number;
  reqManufacturer!: string;
  parentRequestManufacturer!: string;
  reqManufacturerCatalogCode!: string;
  alt!: number;
  resUpc!: number;
  resManufacturer!: string;
  parentResponseManufacturer!: string;
  resManufacturerCatalogCode!: string;
  description!: string;
  price!: number;
  uom!: string;
  matchStatus!: string;
  parentMatchStatus!: string;
  responseStatus!: string;
  parentResponseStatus!: string;
  altItems: AltItem[];
}
