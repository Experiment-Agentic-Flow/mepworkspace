import { DataTypeMask } from '@hcworkspace/ecui/utils-common-model';

export class FilterConditionInfo {
  constructor(
    public text: string,
    public dataTypeMask: DataTypeMask,
    public factory: () => any
  ) {}
}
