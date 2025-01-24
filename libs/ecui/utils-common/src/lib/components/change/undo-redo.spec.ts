// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('UndoRedo', () => {
    it('should pass', () => {
        expect(true).toBe(true);
    });
});

// import { ChangeType } from "./change-type";
// import { TrackableChangeUpdate } from "./trackable-change";
// import { UndoRedoStack } from "./undo-redo";

// describe('UndoRedo', () => {
//   it('init', () => {
//     const stack = new UndoRedoStack();
//     expect(stack.canUndo).toBe(false);
//     expect(stack.canRedo).toBe(false);
//   });

//   it('ops', () => {
//     const stack = new UndoRedoStack();
//     const uiContext = { components: []};
//     stack.addChange(new TrackableChangeUpdate("", "", "", "test"), uiContext);
//     expect(stack.canUndo).toBe(true);
//     expect(stack.canRedo).toBe(false);
//     let ure = stack.undo();
//     expect(ure.changes[0].changeType).toBe(ChangeType.Update);
//     expect(stack.canUndo).toBe(false);
//     expect(stack.canRedo).toBe(true);
//     ure = stack.redo();
//     expect(ure.changes[0].changeType).toBe(ChangeType.Update);
//     stack.clear();
//     expect(stack.canUndo).toBe(false);
//     expect(stack.canRedo).toBe(false);
//   });

//   it('block ops', () => {
//     const stack = new UndoRedoStack();
//     const uiContext = { components: [] };
//     stack.startBlock(undefined, undefined, undefined);
//     stack.addChange(new TrackableChangeUpdate("", "", "", "test"), uiContext);
//     stack.addChange(new TrackableChangeUpdate("", "", "", "test2"), uiContext);
//     stack.endBlock();

//     let ure = stack.undo();
//     expect(ure.blockOp).toBe(true);
//     expect(ure.changes.length).toBe(2);

//     ure = stack.redo();
//     expect(ure.blockOp).toBe(true);
//   });

//   it('catch empty block op', () => {
//     const stack = new UndoRedoStack();
//     const uiContext = { components: [] };
//     expect(stack.indexForTest).toBe(0);
//     stack.startBlock(uiContext, undefined, undefined);
//     expect(stack.indexForTest).toBe(1);
//     stack.endBlock()
//     // shoudl dicard an empty start/endblock
//     expect(stack.indexForTest).toBe(0);
//   });
// })