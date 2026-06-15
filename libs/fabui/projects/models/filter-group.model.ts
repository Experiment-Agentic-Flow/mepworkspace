import { FilterElement } from './filter-element.model';

export interface FilterGroup {
  group: string;
  conditions: FilterElement[];
}
