export const DEFAULT_FILTER_VALUE = 'all';

export const FILTERS_TYPES = ['categories', 'manufacturers', 'materials', 'installTypes', 'productTypes'];

export const FILTERS_API_MAPPER_OBJ = {
  categories: 'Category',
  manufacturers: 'Manufacturer',
  materials: 'Material',
  installTypes: 'InstallType',
  productTypes: 'ProductType',
  path: 'path',
};

export const FILTER_INITIAL_STATE = {
  categories: 'all',
  manufacturers: 'all',
  materials: 'all',
  installTypes: 'all',
  productTypes: 'all',
  path: '',
  touched: false,
};
