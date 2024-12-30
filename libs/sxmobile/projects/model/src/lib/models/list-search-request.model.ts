import { PropertyFilter } from "./property-filter.model";
import { IndustryType } from "./industry-type.enum";

export interface ListSearchRequest {
  industryType: IndustryType;
  searchText: string;
  filters?: PropertyFilter[];
  returnFacets?: boolean;
  sortOrder?: string;
  filterType?: string;
}
