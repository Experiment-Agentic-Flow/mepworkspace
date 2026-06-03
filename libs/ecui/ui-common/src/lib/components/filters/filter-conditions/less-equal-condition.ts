import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class LessEqualCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.LessEqual, true);
  }
  eval(value: number): boolean {
    return value <= this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
