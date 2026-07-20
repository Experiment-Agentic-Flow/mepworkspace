import { FilterChangeTypes } from './filter-change-types';

export class FilterChangeEvent {
  constructor(
    public fieldName: string,
    public changeType: FilterChangeTypes
  ) {}
  data: any;
}
