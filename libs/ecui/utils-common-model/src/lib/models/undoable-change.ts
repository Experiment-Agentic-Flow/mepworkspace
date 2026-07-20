import { ChangeMethod } from './change-method';
import { ChangeType } from './change-type';

export interface UndoableChange {
  idOfRow: string;
  idOfRecord: string;
  typeIdOfRecord: string;
  changeType: ChangeType;
  changeMethod: ChangeMethod;
}
