import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class IsFalseCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.IsFalse);
  }
  eval(value: any): boolean {
    return !value;
  }
}
