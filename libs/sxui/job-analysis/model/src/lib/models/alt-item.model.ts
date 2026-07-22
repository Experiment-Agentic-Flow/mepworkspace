export class AltItem {
  id!: number;
  resUpc!: number;
  resManufacturer!: string;
  resManufacturerCatalogCode!: string;
  description!: string;
  size?: string;
  price!: number;
  uom?: string;
  parentRequestManufacturer?: string;
  parentResponseManufacturer?: string;
  parentMatchStatus?: string;
  parentResponseStatus?: string;
  alternateSource?: string;
}
