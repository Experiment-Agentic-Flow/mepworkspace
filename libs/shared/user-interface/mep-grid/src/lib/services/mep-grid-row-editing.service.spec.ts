import { TestBed } from '@angular/core/testing';
import { MepGridRowEditingService } from './mep-grid-row-editing.service';
import { EditCanceledEvent, FocusedCellChangingEvent, InitNewRowEvent } from 'devextreme/ui/data_grid';
import { DxDataGridComponent } from 'devextreme-angular';

describe('MepGridRowEditingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [MepGridRowEditingService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(MepGridRowEditingService);

    expect(subject).toBeTruthy();
  });

  describe('Row validity state', () => {
    [true, false].forEach((isValid) => {
      it(`should be ${isValid} when a row is ${isValid ? 'valid' : 'not valid'}`, () => {
        const subject = TestBed.inject(MepGridRowEditingService);

        const args = {
          isValid,
        };
        subject.onRowValidating(args);

        expect(subject.isRowValid()).toEqual(isValid);
      });
    });
  });

  describe('Row editing state', () => {
    const editingRowKey = 123;
    const setupSubjectWithEditingRow = () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.onEditingStart({ key: editingRowKey } as any);
      return subject;
    };

    it('should be true when a change is made', () => {
      const subject = setupSubjectWithEditingRow();

      expect(subject.isRowEditing()).toBeTrue();
    });

    it('should reset to false when editing finishes with cancellation', () => {
      const subject = setupSubjectWithEditingRow();

      subject.onEditCanceled({ changes: [] } as EditCanceledEvent);

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with changes', () => {
      const subject = setupSubjectWithEditingRow();

      subject.onSaved({ changes: [] } as EditCanceledEvent);

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with no changes', () => {
      const subject = setupSubjectWithEditingRow();

      subject.onCellPrepared({ key: editingRowKey, row: { isEditing: false } });

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with strange behavior(row field undefined) ', () => {
      const subject = setupSubjectWithEditingRow();

      subject.onCellPrepared({ key: editingRowKey, row: undefined });

      expect(subject.isRowDirty()).toBeFalse();
    });
  });

  describe('Row dirty state', () => {
    const editingRowKey = 123;
    const setupSubjectWithDirtyRow = () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      const args = {
        key: editingRowKey,
        editorOptions: { onValueChanged: () => {}, onKeyDown: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;
      subject.onEditingStart({ key: editingRowKey } as any);
      subject.onEditorPreparing(args);
      return { subject, keyDownMock: args.editorOptions.onKeyDown };
    };

    it('should be true when a change is made', () => {
      const { subject, keyDownMock } = setupSubjectWithDirtyRow();

      keyDownMock();

      expect(subject.isRowDirty()).toBeTrue();
    });

    it('should reset to false when a new row is initialized', () => {
      const { subject, keyDownMock } = setupSubjectWithDirtyRow();
      keyDownMock();

      subject.onNewRowInitialized({} as InitNewRowEvent);

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with cancellation', () => {
      const { subject, keyDownMock } = setupSubjectWithDirtyRow();
      keyDownMock();

      subject.onEditCanceled({ changes: [] } as EditCanceledEvent);

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with changes', () => {
      const { subject, keyDownMock } = setupSubjectWithDirtyRow();
      keyDownMock();

      subject.onSaved({ changes: [] } as EditCanceledEvent);

      expect(subject.isRowDirty()).toBeFalse();
    });

    it('should reset to false when editing finishes with no changes', () => {
      const { subject, keyDownMock } = setupSubjectWithDirtyRow();
      keyDownMock();

      subject.onCellPrepared({ key: editingRowKey, row: { isEditing: false } });

      expect(subject.isRowDirty()).toBeFalse();
    });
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

    describe('New row exclusivity', () => {
      describe('Deselect other rows on row focused', () => {
        it('should deselect the currently selected row(s) when the new row gains focus and the option is enabled', () => {
          const subject = TestBed.inject(MepGridRowEditingService);
          const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
          const deselectSpy = jest.spyOn(args.component, 'deselectAll');

          subject.onFocusedCellChanging(args as FocusedCellChangingEvent);

          expect(deselectSpy).toHaveBeenCalled();
        });

        it('should NOT deselect the currently selected rows when the new row gains focus and the option is disabled', () => {
          const subject = TestBed.inject(MepGridRowEditingService);
          subject.setEditingOptions({ newRowHasExclusivity: false });
          const args = { component: { deselectAll: () => {} }, newRowIndex: 0, rows: [{ isNewRow: true }] };
          const deselectSpy = jest.spyOn(args.component, 'deselectAll');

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
          const deselectSpy = jest.spyOn(args.component, 'deselectAll');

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
        const deselectSpy = jest.spyOn(args.component, 'deselectAll');
        subject.onNewRowInitialized({} as any);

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
        const editCellSpy = jest.spyOn(args.component, 'editCell');

        subject.onNewRowInitialized({} as any);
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
        const editCellSpy = jest.spyOn(args.component, 'editCell');
        subject.onNewRowInitialized({} as any);

        subject.onRowValidating(args);

        expect(editCellSpy).not.toHaveBeenCalled();
      });

      it('should NOT focus the first invalid cell when the new row is not active', () => {
        const subject = TestBed.inject(MepGridRowEditingService);
        subject.setEditingOptions({ newRowHasExclusivity: true });
        const args = {
          component: { editCell: (rowIndex, cellIndex) => {}, deselectAll: () => {} },
          brokenRules: [{ index: 1, columnIndex: 2 }],
        };
        const editCellSpy = jest.spyOn(args.component, 'editCell');

        subject.onRowValidating(args);

        expect(editCellSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Enforce editor min value when value is deleted from a cell', () => {
    it.each([
      { minValue: 1, description: 'positive min' },
      { minValue: 0, description: 'zero min' },
      { minValue: -5, description: 'negative min' },
    ])('should set null value to minValue ($description: $minValue)', ({ minValue }) => {
      const subject = TestBed.inject(MepGridRowEditingService);
      const args = {
        editorOptions: { min: minValue, onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: null };
      args.editorOptions.onValueChanged(valueChangedArgs); // Value change to null

      expect(valueChangedArgs.value).toEqual(minValue);
    });

    it('should NOT set the value when specified minValue is not set', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ enforceMinValue: true });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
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
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: null };
      args.editorOptions.onValueChanged(valueChangedArgs); // Value change to null

      expect(valueChangedArgs.value).toEqual(null);
    });
  });

  describe('trim cell values when contains white spaces', () => {
    it('should trim the values', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ trimValues: true });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: '  dummy value with space   ' };
      args.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toEqual('dummy value with space');
    });

    it('should not trim the values if they are not of string type', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ trimValues: true });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: 123 };
      args.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toEqual(123);
    });

    it('should trim the values when grid cell contains more input fields', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ trimValues: true });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: [' value 1 ', ' value 2 ', ' value 3 '] };
      args.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toEqual(['value 1', 'value 2', 'value 3']);
    });

    it('should not trim the values when trim values options is disabled', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      subject.setEditingOptions({ trimValues: false });
      const args = {
        editorOptions: { onValueChanged: () => {} },
        parentType: 'dataRow',
        dataField: 'anyField',
      } as any;

      // Act
      subject.onEditorPreparing(args);
      const valueChangedArgs = { value: '  dummy value with space   ' };
      args.editorOptions.onValueChanged(valueChangedArgs);

      expect(valueChangedArgs.value).toEqual('  dummy value with space   ');
    });
  });

  describe('focusLastEditedCell', () => {
    it('should focus the last edited cell when grid is provided', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      const mockGridInstance = {
        editCell: jest.fn(),
        getCellElement: jest.fn().mockReturnValue(document.createElement('div')),
        focus: jest.fn(),
      };
      const mockDxGrid = {
        focusedColumnIndex: 2,
        focusedRowIndex: 1,
        instance: mockGridInstance,
      } as unknown as DxDataGridComponent;

      subject.focusLastEditedCell(mockDxGrid);

      expect(mockGridInstance.editCell).toHaveBeenCalledWith(1, 2);
      expect(mockGridInstance.getCellElement).toHaveBeenCalledWith(1, 2);
      expect(mockGridInstance.focus).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });

    it('should handle different row and column indices', () => {
      const subject = TestBed.inject(MepGridRowEditingService);
      const lastFocusedCell = document.createElement('div');
      const mockGridInstance = {
        editCell: jest.fn(),
        getCellElement: jest.fn().mockReturnValue(lastFocusedCell),
        focus: jest.fn(),
      };
      const mockDxGrid = {
        focusedColumnIndex: 5,
        focusedRowIndex: 3,
        instance: mockGridInstance,
      } as unknown as DxDataGridComponent;

      subject.focusLastEditedCell(mockDxGrid);

      expect(mockGridInstance.editCell).toHaveBeenCalledWith(3, 5);
      expect(mockGridInstance.getCellElement).toHaveBeenCalledWith(3, 5);
      expect(mockGridInstance.focus).toHaveBeenCalledWith(lastFocusedCell);
    });
  });
});
