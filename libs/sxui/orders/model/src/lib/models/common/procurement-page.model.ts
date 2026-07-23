import { Paginated } from './paginated.model';

export interface ProcurementPage<T> extends Paginated<T> {
  totalOrders: number;
  totalQuotes: number;
}
