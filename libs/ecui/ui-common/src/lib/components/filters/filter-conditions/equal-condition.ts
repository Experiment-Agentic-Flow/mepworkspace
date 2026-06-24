import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class EqualCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Equal, true);
  }
  eval(value: number | boolean): boolean {
    return value === this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
