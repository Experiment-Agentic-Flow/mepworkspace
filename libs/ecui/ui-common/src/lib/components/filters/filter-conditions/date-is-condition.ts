import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class DateIsCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Equal, true);
  }
  // For equal, see https://stackoverflow.com/questions/492994/compare-two-dates-with-javascript
  eval(value: Date): boolean {
    return +value === +this.input1;
  }
  get hasInputs() {
    return this.input1 !== undefined;
  }
}
