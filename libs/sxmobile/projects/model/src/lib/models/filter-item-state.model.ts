import { FilterType } from '../enums/filter-type.enum';

export interface FilterItemState {
  type: FilterType;
  shouldUpdate: boolean;
}
