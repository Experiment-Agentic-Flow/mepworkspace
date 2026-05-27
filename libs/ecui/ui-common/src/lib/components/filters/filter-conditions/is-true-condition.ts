import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class IsTrueCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.IsTrue);
  }
  eval(value: any): boolean {
    return !!value;
  }
}
