import { Paginated } from "./paginated.mode";

export interface ProcurementPage<T> extends Paginated<T> {
  totalOrders: number;
  totalQuotes: number
}
