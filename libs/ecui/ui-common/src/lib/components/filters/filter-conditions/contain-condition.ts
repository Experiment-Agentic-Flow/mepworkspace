import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class ContainCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.Contain, true);
    this.input1 = "";
  }
  eval(value: string): boolean {
    return !!value && FieldUtils.toLocaleLowerCase(value).indexOf(FieldUtils.toLocaleLowerCase(this.input1)) !== -1;
  }
  get hasInputs() {
    return this.input1 !== "";
  }
}
