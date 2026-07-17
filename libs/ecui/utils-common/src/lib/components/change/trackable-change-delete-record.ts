import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChange } from './trackable-change';

export class TrackableChangeDeleteRecord extends TrackableChange {
  deletedRecord: { id: string; typeId: string };
  constructor(deletedRecord: { id: string; typeId: string }, changeMethod = ChangeMethod.Unknown) {
    super('', deletedRecord.id, deletedRecord.typeId, ChangeType.Delete, changeMethod);
    this.deletedRecord = deletedRecord;
  }
}
