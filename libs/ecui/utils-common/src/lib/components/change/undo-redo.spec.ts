import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChangeUpdate } from "./trackable-change-update";
import { UndoRedoStack } from "./undo-redo";

describe('UndoRedoStack', () => {
  let stack: UndoRedoStack;
  const uiContext = { components: [] };

  beforeEach(() => {
    jest.resetAllMocks();
    stack = new UndoRedoStack();
  });

  it('should initialize with canUndo false, canRedo false, and index 0 when created', () => {
    expect(stack.canUndo).toBe(false);
    expect(stack.canRedo).toBe(false);
    expect(stack.indexForTest).toBe(0);
  });

  describe('addChange', () => {
    it('should set canUndo to true and leave canRedo false when a change is added', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);

      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(false);
      expect(stack.indexForTest).toBe(1);
    });

    it('should emit activeEntryChanged when a change is added', () => {
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(stack.canUndo).toBe(true);
    });

    it('should truncate redo history and prevent redo when a change is added after undo', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field1"), uiContext);
      stack.addChange(new TrackableChangeUpdate("", "", "", "field2"), uiContext);
      stack.undo();
      stack.undo();
      expect(stack.canRedo).toBe(true);
      expect(stack.indexForTest).toBe(0);

      stack.addChange(new TrackableChangeUpdate("", "", "", "field3"), uiContext);

      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(false);
      expect(stack.indexForTest).toBe(1);
    });
  });

  describe('undo', () => {
    it('should return an event with the change, uiContext, and blockOp false when undo is called', () => {
      const change = new TrackableChangeUpdate("", "", "", "field");
      stack.addChange(change, uiContext);

      const event = stack.undo();

      expect(event.changes[0]).toBe(change);
      expect(event.changes[0].changeType).toBe(ChangeType.Update);
      expect(event.uiContext).toBe(uiContext);
      expect(event.blockOp).toBe(false);
      expect(event.changes.length).toBe(1);
    });

    it('should set canUndo to false and canRedo to true when the last change is undone', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);

      stack.undo();

      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(true);
      expect(stack.indexForTest).toBe(0);
    });

    it('should keep canUndo true when there are still undoable changes remaining', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field1"), uiContext);
      stack.addChange(new TrackableChangeUpdate("", "", "", "field2"), uiContext);

      stack.undo();

      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(true);
      expect(stack.indexForTest).toBe(1);
    });

    it('should emit activeEntryChanged when undo is called', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      stack.undo();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should return an empty event without changing the index when there is nothing to undo', () => {
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      const event = stack.undo();

      expect(event.changes.length).toBe(0);
      expect(event.blockOp).toBe(false);
      expect(stack.indexForTest).toBe(0);
      expect(stack.canUndo).toBe(false);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('redo', () => {
    it('should return an event with the change, uiContext, and blockOp false when redo is called after undo', () => {
      const change = new TrackableChangeUpdate("", "", "", "field");
      stack.addChange(change, uiContext);
      stack.undo();

      const event = stack.redo();

      expect(event.changes[0]).toBe(change);
      expect(event.changes[0].changeType).toBe(ChangeType.Update);
      expect(event.uiContext).toBe(uiContext);
      expect(event.blockOp).toBe(false);
      expect(event.changes.length).toBe(1);
    });

    it('should set canRedo to false and canUndo to true after redoing the change', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);
      stack.undo();

      stack.redo();

      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(false);
      expect(stack.indexForTest).toBe(1);
    });

    it('should emit activeEntryChanged when redo is called', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);
      stack.undo();
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      stack.redo();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should return an empty event without changing the index when there is nothing to redo', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      const event = stack.redo();

      expect(event.changes.length).toBe(0);
      expect(event.blockOp).toBe(false);
      expect(stack.indexForTest).toBe(1);
      expect(stack.canRedo).toBe(false);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('clear', () => {
    it('should reset canUndo, canRedo, and index to their initial state when clear is called', () => {
      stack.addChange(new TrackableChangeUpdate("", "", "", "field"), uiContext);

      stack.clear();

      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(false);
      expect(stack.indexForTest).toBe(0);
    });

    it('should emit activeEntryChanged when clear is called', () => {
      const emitSpy = jest.spyOn(stack.activeEntryChanged, 'emit');

      stack.clear();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('block operations', () => {
    it('should return all block changes with blockOp true when a block is undone', () => {
      const change1 = new TrackableChangeUpdate("", "", "", "test");
      const change2 = new TrackableChangeUpdate("", "", "", "test2");
      stack.startBlock(uiContext, undefined, undefined);
      stack.addChange(change1, uiContext);
      stack.addChange(change2, uiContext);
      stack.endBlock();

      const event = stack.undo();

      expect(event.blockOp).toBe(true);
      expect(event.changes.length).toBe(2);
      expect(event.uiContext).toBe(uiContext);
      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(true);
    });

    it('should return all block changes with blockOp true when a block is redone after undo', () => {
      const change1 = new TrackableChangeUpdate("", "", "", "test");
      const change2 = new TrackableChangeUpdate("", "", "", "test2");
      stack.startBlock(uiContext, undefined, undefined);
      stack.addChange(change1, uiContext);
      stack.addChange(change2, uiContext);
      stack.endBlock();
      stack.undo();

      const event = stack.redo();

      expect(event.blockOp).toBe(true);
      expect(event.changes.length).toBe(2);
      expect(event.uiContext).toBe(uiContext);
      expect(stack.canUndo).toBe(true);
      expect(stack.canRedo).toBe(false);
    });

    it('should return block changes in their original add order when redone', () => {
      const change1 = new TrackableChangeUpdate("", "", "", "test");
      const change2 = new TrackableChangeUpdate("", "", "", "test2");
      stack.startBlock(uiContext, undefined, undefined);
      stack.addChange(change1, uiContext);
      stack.addChange(change2, uiContext);
      stack.endBlock();
      stack.undo();

      const event = stack.redo();

      expect(event.changes).toEqual([change1, change2]);
    });

    it('should keep the block stack consistent across repeated undo/redo cycles', () => {
      const change1 = new TrackableChangeUpdate("", "", "", "test");
      const change2 = new TrackableChangeUpdate("", "", "", "test2");
      stack.startBlock(uiContext, undefined, undefined);
      stack.addChange(change1, uiContext);
      stack.addChange(change2, uiContext);
      stack.endBlock();

      for (let cycle = 0; cycle < 3; ++cycle) {
        const undoEvent = stack.undo();
        expect(undoEvent.changes.length).toBe(2);
        expect(stack.canUndo).toBe(false);
        expect(stack.canRedo).toBe(true);

        const redoEvent = stack.redo();
        expect(redoEvent.changes).toEqual([change1, change2]);
        expect(stack.canUndo).toBe(true);
        expect(stack.canRedo).toBe(false);
      }
    });

    it('should discard an empty block when endBlock immediately follows startBlock', () => {
      expect(stack.indexForTest).toBe(0);
      stack.startBlock(uiContext, undefined, undefined);
      expect(stack.indexForTest).toBe(1);

      stack.endBlock();

      expect(stack.indexForTest).toBe(0);
      expect(stack.canUndo).toBe(false);
      expect(stack.canRedo).toBe(false);
    });
  });
});
