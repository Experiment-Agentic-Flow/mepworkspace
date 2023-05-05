export class AltItem {
  id!: number;
  resUpc!: number;
  resManufacturer!: string;
  resManufacturerCatalogCode!: string;
  description!: string;
  price!: string;
  uom?: string;
  parentRequestManufacturer?: string;
  parentResponseManufacturer?: string;
  parentMatchStatus?: string;
  parentResponseStatus?: string;
  alternateSource?:string;
}
