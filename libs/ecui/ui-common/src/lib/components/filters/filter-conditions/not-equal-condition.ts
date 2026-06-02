import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class NotEqualCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.NotEqual, true);
  }
  eval(value: number): boolean {
    return value !== this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
