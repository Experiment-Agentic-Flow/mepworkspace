import { TestBed, inject } from '@angular/core/testing';
import { MepGridRowEditingService } from './mep-grid-row-editing.service';

describe('MepGridRowEditingService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepGridRowEditingService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(MepGridRowEditingService);

    expect(subject).toBeTruthy();
  });

  describe('New row', () => {
    describe('isNewRowActive state', () => {
      it('should be false by default', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        expect(subject.isNewRowActive()).toBeFalse();
      });

      it('should be true when a new row is initialized', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({});

        expect(subject.isNewRowActive()).toBeTrue();
      });

      it('should be false when editing of a new row is cancelled', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({});
        subject.onEditCanceled({ changes: [{ type: 'insert' }] });

        expect(subject.isNewRowActive()).toBeFalse();
      });

      it('should be false when the new row is saved', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({});
        subject.onSaved({ changes: [{ type: 'insert' }] });

        expect(subject.isNewRowActive()).toBeFalse();
      });
    });

    describe('Deselect rows when new row focused', () => {
      it('should deselect the currently selected row(s) when the new row gains focus and the option is enabled', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
        const deselectSpy = spyOn(args.component, 'deselectAll');

        subject.onFocusedCellChanging(args);

        expect(deselectSpy).toHaveBeenCalled();
      });

      it('should NOT deselect the currently selected rows when the new row has focus and the option is disabled', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusiveSelection: false });
        const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
        const deselectSpy = spyOn(args.component, 'deselectAll');

        subject.onFocusedCellChanging(args);

        expect(deselectSpy).not.toHaveBeenCalled();
      });

      it('should NOT deselect the currently selected rows when a regular row has focus and the option is enabled', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        const args = {
          component: { deselectAll: () => {} },
          newRowIndex: 1,
          rows: [{ isNewRow: true }, { isNewRow: false }],
        };
        const deselectSpy = spyOn(args.component, 'deselectAll');

        subject.onFocusedCellChanging(args);

        expect(deselectSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Validation', () => {
    it('should focus the first invalid cell when the new row is configured to have exclusive selection', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ newRowHasExclusiveSelection: true });
      const args = {
        component: { editCell: (rowIndex, cellIndex) => {}, deselectAll: () =>{} },
        brokenRules: [{ index: 1, columnIndex: 2 }],
      };
      const editCellSpy = spyOn(args.component, 'editCell');

      subject.onRowValidating(args);

      expect(editCellSpy).toHaveBeenCalledWith(1, 2);
    });

    it('should NOT focus the first invalid cell when not configured to have exclusive selection', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ newRowHasExclusiveSelection: false });
      const args = {
        component: { editCell: (rowIndex, cellIndex) => {} },
        brokenRules: [{ index: 1, columnIndex: 2 }],
      };
      const editCellSpy = spyOn(args.component, 'editCell');

      subject.onRowValidating(args);

      expect(editCellSpy).not.toHaveBeenCalled();
    });

    it('should deselect any selected row(s) to maintain the new row as the exclusive row', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ newRowHasExclusiveSelection: true });
      const args = {
        component: { deselectAll: (rowIndex, cellIndex) => {}, editCell: () =>{} },
        brokenRules: [{ index: 1, columnIndex: 2 }],
      };
      const deselectSpy = spyOn(args.component, 'deselectAll');
      subject.onRowValidating(args);

      expect(deselectSpy).toHaveBeenCalled();
    });
  });
});
