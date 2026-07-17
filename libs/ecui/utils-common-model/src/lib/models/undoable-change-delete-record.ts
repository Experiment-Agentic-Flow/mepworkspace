import { UndoableChange } from './undoable-change';

export interface UndoableChangeDeleteRecord extends UndoableChange {
  deletedRecord: { id: string };
}
