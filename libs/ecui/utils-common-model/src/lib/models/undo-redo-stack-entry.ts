import { UndoableChange } from './undoable-change';

export class UndoRedoStackEntry {
  //blockType: UndoRedoBlockType;
  change: UndoableChange;
  uiContext: any;
  constructor(change: UndoableChange, uiContext?: any) {
    this.change = change;
    this.uiContext = uiContext;
  }  
}