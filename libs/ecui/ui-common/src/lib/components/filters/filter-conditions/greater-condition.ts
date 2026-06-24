import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class GreaterCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Greater, true);
  }
  eval(value: number): boolean {
    return value > this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
