import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class EndWithCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.EndWith, true);
    this.input1 = "";
  }
  eval(value: string): boolean {
    return !!value && FieldUtils.toLocaleLowerCase(value).endsWith(FieldUtils.toLocaleLowerCase(this.input1));
  }
  get hasInputs() {
    return this.input1 !== "";
  }
}
