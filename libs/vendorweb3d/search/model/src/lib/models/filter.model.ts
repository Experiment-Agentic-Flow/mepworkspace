export interface Filters {
  categories: string[];
  manufacturers: string[];
  materials: string[];
  installTypes: string[];
  productTypes: string[];
}

export interface FiltersState {
  categories: string;
  manufacturers: string;
  materials: string;
  installTypes: string;
  productTypes: string;
}

export const FILTER_INITIAL_STATE = {
  categories: 'all',
  manufacturers: 'all',
  materials: 'all',
  installTypes: 'all',
  productTypes: 'all',
};

export interface FilterData {
  type: string;
  data: FilterItem[];
}

export interface FilterItem {
  key: string;
  field: string;
  value: string;
}
