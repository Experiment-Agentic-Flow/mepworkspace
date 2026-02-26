import { ChangeHistoryRowEntry } from './change-history-row-entry';
import { ChangeHistoryRowSection } from './change-history-row-section';

export class ChangeHistoryRow {
  id: string; // Used for unicity in lists and debugging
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
  changeType: string;
  changeMethod: string;

  expandedSections: ChangeHistoryRowSection[] = [];

  // UI
  isHidden = false; // allow us to hide certain entries 
  changeTypeText: string;
  changeMethodText: string = "by Editing";
  toText: string = "to";
  rowTitle: string = "";
  changedBaseValueText: string = "";
  baseEntry: ChangeHistoryRowEntry;
}