import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class LessCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Less, true);
  }
  eval(value: number): boolean {
    return value < this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
