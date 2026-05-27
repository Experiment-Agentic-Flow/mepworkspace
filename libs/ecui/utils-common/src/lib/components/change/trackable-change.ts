import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';

export class TrackableChange {
  public baseItemId: string;
  constructor(
    public idOfRow: string,
    public idOfRecord: string,
    public typeIdOfRecord: string,
    public changeType: ChangeType,
    public changeMethod: ChangeMethod
  ) {}
}
