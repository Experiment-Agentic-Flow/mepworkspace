import { ChangeMethod } from './change-method';
import { ChangeType } from './change-type';
import { UndoRedoStackEntry } from './undo-redo-stack-entry';

export class UndoRedoStartBlockStackEntry extends UndoRedoStackEntry {
  level: number;
  constructor(level: number, uiContext: any, changeType: ChangeType, changeMethod: ChangeMethod) {
    super(
      { typeIdOfRecord: '', idOfRow: '', idOfRecord: '', changeType: changeType, changeMethod: changeMethod },
      uiContext
    );
    this.level = level;
    //this.blockType = UndoRedoBlockType.StartBlock;
  }
}
