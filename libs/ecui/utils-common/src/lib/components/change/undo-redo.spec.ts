import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChangeUpdate } from "./trackable-change-update";
import { UndoRedoStack } from "./undo-redo";

describe('UndoRedoStack', () => {
  describe('constructor', () => {
    it('should initialize empty stack state', () => {
      const stack = new UndoRedoStack();
      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(false);
    });
  });

  describe('general', () => {
    it('should add, undo, redo, and clear changes', () => {
      const stack = new UndoRedoStack();
      const uiContext = { components: []};
      stack.addChange(new TrackableChangeUpdate("", "", "", "test"), uiContext);
      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(false);
      let ure = stack.undo();
      expect(ure.changes[0].changeType).toBe(ChangeType.Update);
      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(true);
      ure = stack.redo();
      expect(ure.changes[0].changeType).toBe(ChangeType.Update);
      stack.clear();
      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(false);
    });

    it('should undo and redo a block of changes', () => {
      const stack = new UndoRedoStack();
      const uiContext = { components: [] };
      stack.startBlock(undefined, undefined, undefined);
      stack.addChange(new TrackableChangeUpdate("", "", "", "test"), uiContext);
      stack.addChange(new TrackableChangeUpdate("", "", "", "test2"), uiContext);
      stack.endBlock();

      let ure = stack.undo();
      expect(ure.blockOp).toBe(true);
      expect(ure.changes.length).toBe(2);

      ure = stack.redo();
      expect(ure.blockOp).toBe(true);
    });
  });

  describe('endBlock', () => {
    it('should discard an empty block when endBlock follows startBlock immediately', () => {
      const stack = new UndoRedoStack();
      const uiContext = { components: [] };
      expect(stack.indexForTest).toBe(0);
      stack.startBlock(uiContext, undefined, undefined);
      expect(stack.indexForTest).toBe(1);
      stack.endBlock()
      // shoudl dicard an empty start/endblock
      expect(stack.indexForTest).toBe(0);
    });
  });
});
