import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class DateBeforeCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Less, true);
  }
  eval(value: Date): boolean {
    return value < this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
