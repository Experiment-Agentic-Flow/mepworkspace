import {
  categoriesFilters,
  installTypeFilters,
  manufacturerFilters,
  materialFilters,
  productFilters,
} from '../mock-data/filters';

export interface FilterItem {
  id: number;
  field: string;
  value: string;
}

export interface FiltersType {
  manufacturer: FilterItem;
  categories: FilterItem;
  material: FilterItem;
  installType: FilterItem;
  product: FilterItem;
}

export const FILTER_INITIAL_STATE = {
  manufacturer: manufacturerFilters[0],
  categories: categoriesFilters[0],
  material: materialFilters[0],
  installType: installTypeFilters[0],
  product: productFilters[0],
};
