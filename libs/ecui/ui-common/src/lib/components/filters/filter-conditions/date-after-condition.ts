import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class DateAfterCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Greater, true);
  }
  eval(value: Date): boolean {
    return value > this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
