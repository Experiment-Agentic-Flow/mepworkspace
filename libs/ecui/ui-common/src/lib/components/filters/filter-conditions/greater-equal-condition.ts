import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class GreaterEqualCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.GreaterEqual, true);
  }
  eval(value: number): boolean {
    return value >= this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
