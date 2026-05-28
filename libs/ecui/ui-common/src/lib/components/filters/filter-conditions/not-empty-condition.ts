import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class NotEmptyCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.NotEmpty);
  }
  eval(value: any): boolean {
    return !!value;
  }
}
