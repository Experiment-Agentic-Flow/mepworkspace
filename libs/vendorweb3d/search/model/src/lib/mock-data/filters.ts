import { FilterItem } from '../models/filter.model';

export const manufacturerFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Manufacturers',
    value: 'Manufacturer: All',
  },
  {
    id: 2,
    field: 'A-T Controld',
    value: 'Manufacturer: A-T Controld',
  },
  {
    id: 3,
    field: 'AAA Tech',
    value: 'Manufacturer: AAA Tech',
  },
  {
    id: 4,
    field: 'ACL',
    value: 'Manufacturer: ACL',
  },
  {
    id: 5,
    field: 'Acme Cryogenics',
    value: 'Manufacturer: Acme Cryogenics',
  },
];

export const categoriesFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Categories',
    value: 'Categories: All',
  },
  {
    id: 2,
    field: 'Accessories',
    value: 'Categories: Accessories',
  },
  {
    id: 3,
    field: 'Cable Trays',
    value: 'Categories: Cable Trays',
  },
  {
    id: 4,
    field: 'Condduit',
    value: 'Categories: Condduit',
  },
  {
    id: 5,
    field: 'Conduit Fittings',
    value: 'Categories: Conduit Fittings',
  },
];

export const materialFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Materials',
    value: 'Material: All',
  },
  {
    id: 2,
    field: 'Cast Iron',
    value: 'Material: Cast Iron',
  },
  {
    id: 3,
    field: 'Galvanized steel',
    value: 'Material: Galvanized steel',
  },
  {
    id: 4,
    field: 'Stainless steel',
    value: 'Material: Stainless steel',
  },
];

export const installTypeFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Install Types',
    value: 'Install Type: All',
  },
  {
    id: 2,
    field: 'Simple',
    value: 'Install Type: Simple',
  },
  {
    id: 3,
    field: 'Difficult',
    value: 'Install Type: Difficult',
  },
];

export const productFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Products',
    value: 'Product: All',
  },
  {
    id: 2,
    field: 'Trimble',
    value: 'Product: Trimble',
  },
  {
    id: 3,
    field: 'Ferguson',
    value: 'Product: Ferguson',
  },
];

export const FILTERS_TYPES = ['manufacturer', 'categories', 'material', 'installType', 'product'];
