import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChange } from './trackable-change';

export class TrackableChangeAddRecord extends TrackableChange {
  addedRecord: { id: string, typeId: string };
  constructor(addedRecord: { id: string; typeId: string }, changeMethod = ChangeMethod.Unknown) {
    super("", addedRecord.id, addedRecord.typeId, ChangeType.Add, changeMethod);
    this.addedRecord = addedRecord;
  }
}
