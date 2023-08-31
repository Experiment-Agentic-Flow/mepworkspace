import { AlternateItem } from "./alternate-item.model";

export interface Distributor {
  name: string;
  distributorId: string;
  distributorPrice: number;
  distributorTotalPrice: number;
  uom: string;
  isPriceExists: boolean;
  isSelected: boolean;
  supplierQuantity: number;
  alternateItem: AlternateItem;
}
