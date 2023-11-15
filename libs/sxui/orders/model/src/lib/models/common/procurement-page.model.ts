import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";

export interface ProcurementPage<T> extends Paginated<T> {
  totalOrders: number;
  totalQuotes: number
}
