import { ResultFilterCategoryItem } from './result-filter-category-item';

export interface ResultFilterCategory {
  filterKey: string;
  filterTitle: string;
  filterItems: Array<ResultFilterCategoryItem>;
}
