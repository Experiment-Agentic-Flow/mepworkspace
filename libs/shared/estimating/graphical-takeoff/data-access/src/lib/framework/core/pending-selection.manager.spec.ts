import { TestBed } from '@angular/core/testing';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { PendingSelectionManager } from './pending-selection.manager';

describe('PendingSelectionManager', () => {
  let pendingSelectionManager: PendingSelectionManager;

  beforeEach(() => {
    pendingSelectionManager = TestBed.configureTestingModule({
      providers: [],
    }).inject(PendingSelectionManager);
  });

  describe('completeSelection()', () => {
    it('should emit the first and second selection', () => {
      let selections;
      pendingSelectionManager.annotationsSelected$.subscribe((items) => (selections = items));
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: () => true,
      });

      pendingSelectionManager.completeSelection({ id: 'item2' });

      expect(selections).toEqual({ firstItemSelected: { id: 'item1' }, secondItemSelected: { id: 'item2' } });
    });
  });

  describe('anyPendingSelection()', () => {
    it('should return true if there has been a first item selected', () => {
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: () => true,
      });

      const selectionPending = pendingSelectionManager.anyPendingSelection();

      expect(selectionPending).toEqual(true);
    });

    it('should return false if there has not been a first item selected', () => {
      const selectionPending = pendingSelectionManager.anyPendingSelection();

      expect(selectionPending).toEqual(false);
    });
  });

  describe('verifySelection()', () => {
    it('should be falsy if the initialItem is not set', () => {
      const isValidSelection = pendingSelectionManager.verifySelection([]);

      expect(isValidSelection).toBeFalsy();
    });

    it('should be falsy if the callback is not set', () => {
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: null,
      });
      const isValidSelection = pendingSelectionManager.verifySelection([]);

      expect(isValidSelection).toBeFalsy();
    });

    it('should be falsy if the callback returns false', () => {
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: () => false,
      });
      const isValidSelection = pendingSelectionManager.verifySelection([]);

      expect(isValidSelection).toBeFalsy();
    });

    it('should be truthy if the callback returns true', () => {
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: () => true,
      });
      const isValidSelection = pendingSelectionManager.verifySelection([]);

      expect(isValidSelection).toBeTruthy();
    });
  });

  describe('cancelSelection()', () => {
    it('should set the initial selection to null', () => {
      pendingSelectionManager.startSelection({
        firstItemSelected: { id: 'item1' } as FabricObject,
        verifySelectionCallback: () => true,
      });

      pendingSelectionManager.cancelSelection();

      expect(pendingSelectionManager.anyPendingSelection()).toEqual(false);
    });
  });
});
