import { FilterCondition } from './filter-condition';
import { FilterConditionTypes } from './filter-condition';

export class NoneCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.None);
  }
  eval(value: any): boolean {
    return true;
  }
}
