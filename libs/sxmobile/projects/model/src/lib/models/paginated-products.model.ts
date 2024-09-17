import { Paginated, ProductItem } from "@hcworkspace/sxmobile/projects/model";
import { Facets } from "./facets.model";

export interface PaginatedProducts<T> extends Paginated<ProductItem> {
  facets?: Facets;
}
