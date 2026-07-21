import { UndoableChange } from './undoable-change';

export interface UndoableChangeAddRecord extends UndoableChange {
  addedRecord: { id: string };
}
