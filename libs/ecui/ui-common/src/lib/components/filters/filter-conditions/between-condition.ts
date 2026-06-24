import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class BetweenCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Between, true, true);
  }
  eval(value: number): boolean {
    return value >= this.input1 && value <= this.input2;
  }
  get hasInputs() {
    return this.input1 !== undefined && this.input2 !== undefined;
  }
}
