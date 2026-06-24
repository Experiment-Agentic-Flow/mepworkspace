import { FieldInfoBase } from '@hcworkspace/ecui/utils-common-model';

export class CombineLikeItemsInfo {
  constructor(
    public criteriaFieldInfos: FieldInfoBase[] = [],
    public copyIfIdenticalFieldNames: string[] = [],
    public prefixTemplate: string = '',
    public prefixedFieldName: string = ''
  ) {
  }
}
