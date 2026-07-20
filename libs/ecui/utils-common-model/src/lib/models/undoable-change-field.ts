import { UndoableChange } from './undoable-change';

export interface UndoableChangeField extends UndoableChange {
  baseChangeFieldName: string;
  fromValues: { [fieldName: string]: any };
  toValues: { [fieldName: string]: any };
}
