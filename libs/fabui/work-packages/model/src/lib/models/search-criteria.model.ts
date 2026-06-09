import { FilterGroup } from './filter-group.model';
import { KeywordSearch } from './keyword-search.model';

export interface SearchCriteria {
  keyword?: KeywordSearch;
  filters?: FilterGroup;
}
