import { Filters } from './filter.model';
import { Paginated, Product } from '@hcworkspace/vendorweb3d/shared/model';

export interface PaginatedProduct extends Paginated<Product> {
  facets?: Filters;
}
