import { PropertyFilter } from "./property-filter.model";
import { IndustryType } from "./industry-type.enum";

export interface ListSearchRequest {
  industryType: IndustryType;
  filters?: PropertyFilter[];
  returnFacets?: boolean;
  sortOrder?: string;
}
