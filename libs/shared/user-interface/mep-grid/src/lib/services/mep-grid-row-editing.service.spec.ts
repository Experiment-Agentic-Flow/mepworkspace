import { TestBed, inject } from '@angular/core/testing';
import { MepGridRowEditingService } from './mep-grid-row-editing.service';
import { EditCanceledEvent, FocusedCellChangingEvent, InitNewRowEvent } from 'devextreme/ui/data_grid';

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

        subject.onNewRowInitialized({} as InitNewRowEvent);

        expect(subject.isNewRowActive()).toBeTrue();
      });

      it('should be false when editing of a new row is cancelled', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({} as InitNewRowEvent);
        subject.onEditCanceled({ changes: [{ type: 'insert' }] } as EditCanceledEvent);

        expect(subject.isNewRowActive()).toBeFalse();
      });

      it('should be false when the new row is saved', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({} as InitNewRowEvent);
        subject.onSaved({ changes: [{ type: 'insert' }] } as EditCanceledEvent);

        expect(subject.isNewRowActive()).toBeFalse();
      });
    });

    describe('newRowHasChanges state', () => {
      it('should be false when a new row is initialized', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        subject.onNewRowInitialized({} as InitNewRowEvent);

        expect(subject.newRowHasChanges()).toBeFalse();
      });

      it('should be true when a new row is initialized and a change is made', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        const args = {
          editorOptions: { min: 1, onValueChanged: () => {} },
          parentType: 'dataRow',
        } as any;

        subject.onNewRowInitialized({} as InitNewRowEvent);
        subject.onEditorPreparing(args);
        const valueChangedArgs = { value: null };
        args.editorOptions.onValueChanged(valueChangedArgs);

        expect(subject.newRowHasChanges()).toBeTrue();
      });

      it('should be false when a row is not new and a change is made', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        const args = {
          editorOptions: { min: 1, onValueChanged: () => {} },
          parentType: 'dataRow',
        } as any;

        subject.onEditorPreparing(args);
        const valueChangedArgs = { value: null };
        args.editorOptions.onValueChanged(valueChangedArgs);

        expect(subject.newRowHasChanges()).toBeFalse();
      });
    });

    describe('isNewRowValid state', () => {
      [true, false].forEach((isValid) => {
        it(`should be ${isValid} when a new row is ${isValid ? 'valid' : 'not valid'}`, () => {
          const subject = TestBed.inject(MepGridRowEditingService);

          subject.onNewRowInitialized({} as InitNewRowEvent);
          const args = {
            component: { deselectAll: (rowIndex, cellIndex) => {}, editCell: () => {} },
            brokenRules: [{ index: 1, columnIndex: 2 }],
            isValid
          };
          subject.onRowValidating(args);

          expect(subject.isNewRowValid()).toEqual(isValid);
        });
      });

      it('should be false when row is not new', () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        const args = {
          component: { deselectAll: (rowIndex, cellIndex) => {}, editCell: () => {} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
          isValid: true
        };
        subject.onRowValidating(args);

        expect(subject.isNewRowValid()).toBeFalse();
      });
    });

    describe('New row exclusivity', () => {
      describe('Deselect other rows on row focused', () => {
        it('should deselect the currently selected row(s) when the new row gains focus and the option is enabled', () => {
          const subject = TestBed.inject(MepGridRowEditingService);
          const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
          const deselectSpy = spyOn(args.component, 'deselectAll');

          subject.onFocusedCellChanging(args as FocusedCellChangingEvent);

          expect(deselectSpy).toHaveBeenCalled();
        });

        it('should NOT deselect the currently selected rows when the new row gains focus and the option is disabled', () => {
          const subject = TestBed.inject(MepGridRowEditingService);
          subject.setEditingOptions({ newRowHasExclusivity: false });
          const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
          const deselectSpy = spyOn(args.component, 'deselectAll');

          subject.onFocusedCellChanging(args as FocusedCellChangingEvent);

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

          subject.onFocusedCellChanging(args as FocusedCellChangingEvent);

          expect(deselectSpy).not.toHaveBeenCalled();
        });
      });

      it('should prevent selection of other row when the new row is active and invalid to maintain the new row as the exclusive row', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusivity: true });
        const args = {
          component: { deselectAll: (rowIndex, cellIndex) => {}, editCell: () => {} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
        };
        const deselectSpy = spyOn(args.component, 'deselectAll');
        subject.onNewRowInitialized({}as any);

        subject.onRowValidating(args);

        expect(deselectSpy).toHaveBeenCalled();
      });
    });

    describe('Focus invalid cells', () => {
      it('should focus the first invalid cell when the new row is active and configured to have exclusive selection', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusivity: true });
        const args = {
          component: { editCell: (rowIndex, cellIndex) => {}, deselectAll: () => {} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
        };
        const editCellSpy = spyOn(args.component, 'editCell');
        
        subject.onNewRowInitialized({}as any);
        subject.onRowValidating(args);

        expect(editCellSpy).toHaveBeenCalledWith(1, 2);
      });

      it('should NOT focus the first invalid cell when not configured to have exclusive selection', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusivity: false });
        const args = {
          component: { editCell: (rowIndex, cellIndex) => {} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
        };
        const editCellSpy = spyOn(args.component, 'editCell');
        subject.onNewRowInitialized({}as any);
        
        subject.onRowValidating(args);
  
        expect(editCellSpy).not.toHaveBeenCalled();
      });

      it('should NOT focus the first invalid cell when the new row is not active', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusivity: true });
        const args = {
          component: { editCell: (rowIndex, cellIndex) => {}, deselectAll: () =>{} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
        };
        const editCellSpy = spyOn(args.component, 'editCell');
        
        subject.onRowValidating(args);

        expect(editCellSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Enforce editor min value when value is deleted from a cell', () => {
    it('should set the value to be the specified minValue by default when a minValue exists', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      const args = {
        editorOptions: { min: 1, onValueChanged: () => {} },
        parentType: 'dataRow',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: null };
      args.editorOptions.onValueChanged(valueChangedArgs); // Value change to null

      expect(valueChangedArgs.value).toEqual(1);
    });

    it('should NOT set the value when specified minValue is not set', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ enforceMinValue: true });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: null };
      args.editorOptions.onValueChanged(valueChangedArgs); // Value change to null

      expect(valueChangedArgs.value).toEqual(null);
    });

    it('should NOT set the value when specified option is disabled', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ enforceMinValue: false });
      const args = {
        editorOptions: { min: 1, onValueChanged: () => {} },
        parentType: 'dataRow',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: null };
      args.editorOptions.onValueChanged(valueChangedArgs); // Value change to null

      expect(valueChangedArgs.value).toEqual(null);
    });
  });
});
