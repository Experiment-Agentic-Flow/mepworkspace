import {
  classScheduleFilters,
  fileFormatFilters,
  fittingFilters,
  installTypeFilters,
  manufacturerFilters,
  materialFilters,
  productFilters,
  productLineFilters,
} from '../mock-data/filters';

export interface FilterItem {
  id: number;
  field: string;
  value: string;
}

export interface FiltersType {
  fitting: FilterItem;
  manufacturer: FilterItem;
  productLine: FilterItem;
  material: FilterItem;
  classSchedule: FilterItem;
  installType: FilterItem;
  fileFormat: FilterItem;
  product: FilterItem;
}

export const FILTER_INITIAL_STATE = {
  fitting: fittingFilters[0],
  manufacturer: manufacturerFilters[0],
  productLine: productLineFilters[0],
  material: materialFilters[0],
  classSchedule: classScheduleFilters[0],
  installType: installTypeFilters[0],
  fileFormat: fileFormatFilters[0],
  product: productFilters[0],
};
