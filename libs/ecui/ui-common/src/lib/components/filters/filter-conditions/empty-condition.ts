import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class EmptyCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Empty);
  }
  eval(value: any): boolean {
    return !value;
  }
}
