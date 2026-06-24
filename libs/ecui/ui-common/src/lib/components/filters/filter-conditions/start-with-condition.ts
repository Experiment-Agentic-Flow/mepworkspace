import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { FilterCondition, FilterConditionTypes } from './filter-condition';

export class StartWithCondition extends FilterCondition {
  constructor() {
    super(FilterConditionTypes.StartWith, true);
    this.input1 = "";
  }
  eval(value: string): boolean {
    return !!value && FieldUtils.toLocaleLowerCase(value).startsWith(FieldUtils.toLocaleLowerCase(this.input1));
  }
  get hasInputs() {
    return this.input1 !== "";
  }
}
