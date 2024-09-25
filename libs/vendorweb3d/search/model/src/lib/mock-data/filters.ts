import { FilterItem } from '../models/filter.model';

export const fittingFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Fitting types',
    value: 'Fitting: All',
  },
  {
    id: 2,
    field: 'Fitting 1',
    value: 'Fitting: Fitting 1',
  },
  {
    id: 3,
    field: 'Fitting 2',
    value: 'Fitting: Fitting 2',
  },
  {
    id: 4,
    field: 'Fitting 4',
    value: 'Fitting: Fitting 4',
  },
];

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

export const productLineFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Product Lines',
    value: 'Product Line: All',
  },
  {
    id: 2,
    field: 'M_SS BW Ftgs WTS-1_5',
    value: 'Product Line: M_SS BW Ftgs WTS-1_5',
  },
  {
    id: 3,
    field: 'M_SS BW Ftgs WTS-2 M_SS BW Ftgs',
    value: 'Product Line: M_SS BW Ftgs WTS-2',
  },
  {
    id: 4,
    field: 'M_SS BW Ftgs WTS-2_5',
    value: 'Product Line: M_SS BW Ftgs WTS-2_5',
  },
  {
    id: 5,
    field: 'WTSM_SS BW Ftgs WTS-3',
    value: 'Product Line: WTSM_SS BW Ftgs WTS-3',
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

export const classScheduleFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All Class/Schedule',
    value: 'Class/Schedule: All',
  },
  {
    id: 2,
    field: 'WTS-5',
    value: 'Class/Schedule: WTS-5',
  },
  {
    id: 3,
    field: 'WTS-1',
    value: 'Class/Schedule: WTS-1',
  },
  {
    id: 4,
    field: 'WTS-3',
    value: 'Class/Schedule: WTS-3',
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

export const fileFormatFilters: FilterItem[] = [
  {
    id: 1,
    field: 'All File Formats',
    value: 'File Format: All',
  },
  {
    id: 2,
    field: 'PDF',
    value: 'File Format: PDF',
  },
  {
    id: 3,
    field: 'JPG',
    value: 'File Format: JPG',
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

export const FILTERS_TYPES = [
  'fitting',
  'manufacturer',
  'productLine',
  'material',
  'classSchedule',
  'installType',
  'fileFormat',
  'product',
];
