export const DEFAULT_FILTER_VALUE = 'all';

export const FILTERS_TYPES = [
  'categories',
  'manufacturers',
  'alternateManufacturers',
  'brands',
  'materials',
  'installTypes',
  'productTypes',
  'materialSchedule',
  'pressureClass',
  'fergusonFeatured',
];

export const FILTERS_API_MAPPER_OBJ = {
  categories: 'Category',
  manufacturers: 'Manufacturer',
  alternateManufacturers: 'AlternateManufacturer',
  brands: 'Brand',
  materials: 'Material',
  installTypes: 'InstallType',
  productTypes: 'ProductType',
  fergusonFeatured: 'FergusonApproved',
  materialSchedule: 'MaterialSchedule',
  pressureClass: 'PressureClass',
  path: 'path',
  manufProductLine: 'manufProductLine',
};

export const FILTER_INITIAL_STATE = {
  categories: 'all',
  manufacturers: 'all',
  alternateManufacturers: 'all',
  brands: 'all',
  materials: 'all',
  installTypes: 'all',
  productTypes: 'all',
  materialSchedule: 'all',
  pressureClass: 'all',
  path: '',
  manufProductLine: null,
  touched: false,
};

export const FERGUSON_FEATURED_LABEL = 'fergusonFeatured';

export const MIN_OPTIONS_TO_ENABLE_FILTER = 2;
