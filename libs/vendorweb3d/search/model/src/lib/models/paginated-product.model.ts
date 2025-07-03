import { Filters } from './filter.model';
import { Paginated, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

export interface PaginatedProduct extends Paginated<ProductDetails> {
  facets?: Filters;
}
