import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class NotBetweenCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.NotBetween, true, true);
  }
  eval(value: number): boolean {
    return value < this.input1 || value > this.input2;
  }
  get hasInputs() {
    return this.input1 !== undefined && this.input2 !== undefined;
  }
}
