import { UndoableChange } from './undoable-change';

export class UndoRedoEvent {
  blockOp: boolean; // not really needed, but useful for UTs
  changes: UndoableChange[]; // an change could actually be a block of changes, a normal change just has one entry in the array
  uiContext: any;
  constructor(changes?: UndoableChange[], uiContext?: any) {
    this.blockOp = false;
    this.changes = changes ?? [];
    this.uiContext = uiContext;
  }  
}