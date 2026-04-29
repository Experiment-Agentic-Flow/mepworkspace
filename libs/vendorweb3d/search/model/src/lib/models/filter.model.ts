export interface Filters {
  categories: SubFiltersItem[];
  manufacturers: SubFiltersItem[];
  alternateManufacturers: SubFiltersItem[];
  brands: SubFiltersItem[];
  materials: SubFiltersItem[];
  installTypes: SubFiltersItem[];
  productTypes: SubFiltersItem[];
  materialSchedule: SubFiltersItem[];
  pressureClass: SubFiltersItem[];
}

export interface FiltersState {
  categories: string;
  manufacturers: string;
  alternateManufacturers?: string;
  brands?: string;
  materials: string;
  installTypes: string;
  productTypes: string;
  path: string;
  manufProductLine: number;
  materialSchedule: string;
  pressureClass: string;
  fergusonFeatured?: string;
  touched?: boolean;
}

export interface FilterData {
  type: string;
  data: FilterItem[];
}

export interface FilterItem {
  key: string;
  field: string;
  value: string;
}

export interface FilterParam {
  property: string;
  values: string[];
}

export interface SubFiltersItem {
  name: string,
  value: string,
  count: number,
}
