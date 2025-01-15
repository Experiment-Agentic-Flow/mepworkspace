import { Paginated } from './paginated.model';
import { ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { Facets } from './facets.model';

export interface PaginatedProducts<T> extends Paginated<ProductItem> {
  facets?: Facets;
}
