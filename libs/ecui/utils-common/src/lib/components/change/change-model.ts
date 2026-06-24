import { HistoryFieldChange } from './history-field-change';
import { ChangeHistoryRow, ChangeType, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

export class ChangeModel {
  id: string;
  // Local time; convert if server uses different format
  dateOfChange: Date;
  // User's TID name and UUID
  userName: string;
  userId: string;
  // The type of object the change is related to. Could be type ID or class name. Used for filtering by container type (Estimate/CL)
  objectTypeId: string;
  // The ID of object the change is related to.
  // Could be the object for EstimateItem which may include its Estimate; if not, parent ID is needed
  objectId: string;
  // Just number in case of incompatible types
  //changeType: number;
  // DVR: I think our standard types should be strings, and if users of history service want extras they can define them as their own strings
  changeType: ChangeType;
  // Further explanation of the change
  changeMethod: ChangeMethod;

  baseFieldName: string;

  // Note from DVR: There should be a primary change and then the related (cascaded) changes.  The cascaded changes should be sorted alphbetically by field display name
  values: HistoryFieldChange[] = [];

  // UI
  isExpanded = false;
  changeTypeText: string;
  changeMethodText: string;
  changeHistoryRow: ChangeHistoryRow;
}
