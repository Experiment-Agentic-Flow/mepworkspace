import { UndoRedoStackEntry } from './undo-redo-stack-entry';

export class UndoRedoEndBlockStackEntry extends UndoRedoStackEntry {
  level: number;
  
  constructor (level: number) {
    super(undefined, undefined);
      this.level = level;
  }
}