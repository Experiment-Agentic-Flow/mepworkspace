import { FilterableItem } from './model-properties-filter-type';

export interface FilterableItemSelectionEvent {
  type: 'models' | 'propertySets' | 'propertyTypes';
  items: FilterableItem[];
}
