import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { GridRowManagerService, NewRowConfig } from "./grid-row-manager.service";

describe('Grid Row Manager Service', () => {

  let dataGridStub: {
    instance: {
      addColumn, cancelEditData, columnOption, deleteRow, getCellElement, getRowElement, editCell, focus, refresh,
      onEditorPreparing, onRowValidating, onRowUpdating, onRowPrepared, getRowIndexByKey,
      onRowRemoved, onContentReady, onOptionChanged, onKeyDown, onFocusedCellChanged
    },
    ngOnDestroy
  };
  let newRowOptionsStub: NewRowConfig<any>

  beforeEach(() => {
    newRowOptionsStub = {
      newRowPosition: 'top',
      newRowData: {},
      autoAddNewRow: false
    };
    dataGridStub = <any>{
      dataSource: undefined,
      editing: {},
      scrolling: {},
      paging: {},
      instance: {
        on: (name: string, event) => {
          // Hook up the stub with service subscribed events so we can test using the implemented event handlers.
          if (name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
          if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
          if (name === 'rowUpdating') dataGridStub.instance.onRowUpdating = event;
          if (name === 'rowPrepared') dataGridStub.instance.onRowPrepared = event;
          if (name === 'rowRemoved') dataGridStub.instance.onRowRemoved = event;
          if (name === 'contentReady') dataGridStub.instance.onContentReady = event;
          if (name === 'optionChanged') dataGridStub.instance.onOptionChanged = event;
          if (name === 'keyDown') dataGridStub.instance.onKeyDown = event;
          if (name === 'focusedCellChanged') dataGridStub.instance.onFocusedCellChanged = event;
        },
        cancelEditData: () => { },
        deleteRow: () => { },
        getCellElement: () => { },
        getRowElement: () => { return [{ getElementsByClassName() { return ({}) } }] },
        getRowIndexByKey: () => { },
        editCell: () => { },
        addColumn: () => { },
        columnOption: () => ({ validationRules: [] }),
        focus: () => { },
        refresh: () => { },
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [GridRowManagerService],
    });
  });

  it('should create', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(subject).toBeTruthy();
  });

  it('should check if the provided datagrid is not defined or has not yet been initialized and throw an error', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    expect(() => subject.initialize(null, <any>{})).toThrow();
    expect(() => subject.initialize(<any>{ instance: null }, <any>{})).toThrow();
  });

  it('should check fields that will display as empty (null values) for required validators and throw an error that specifies a custom validator must be implemented for that field', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
    dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [{ type: 'required' }] });
    const newRowOptions = new NewRowConfig();
    newRowOptions.newRowData = { id: '1', description: null }; // Specifying a null value means the field will be empty when added.

    expect(() => subject.initialize(<any>dataGridStub, newRowOptions)).toThrow('Validator rules of type="required" are not supported. Please implement a custom validator rule for column description');
    expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description');
  });

  it('should check that a grid instance has been provided before allowing the datasource to be set', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(() => subject.setDataSource([{}])).toThrow();
  });

  it('should set the grids datasource', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    subject.initialize(<any>dataGridStub, newRowOptionsStub);
    subject.setDataSource([{}]);

    // Assert
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  });

  it('should set the grids datasource when specified as part of the initialization', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    // Act
    subject.initialize(<any>dataGridStub, newRowOptionsStub, [{}]);

    // Assert
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  });

  it('should set the grids datasource to be a copy of the data provided', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    subject.initialize(<any>dataGridStub, newRowOptionsStub);
    const sourceItems = [{}];

    // Act
    subject.setDataSource([{}]);

    // Assert
    expect(subject.dataGrid.dataSource).not.toBe(sourceItems);
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  })

  it('should not emit after the grid has been destroyed', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    subject.initialize(<any>dataGridStub, newRowOptionsStub, [
      { id: '1', description: 'item a' },
    ]);
    dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: '1' } });

    const emits = [];
    subject.rowDeleted$.subscribe(v => emits.push(v));

    // Act
    dataGridStub.ngOnDestroy();
    dataGridStub.instance.onRowRemoved({ key: { id: '1' } });

    expect(emits.length).toEqual(0);
  });

  /**
   * The grid will occasionally not show the validation errors for a cell that has failed validation, usually it is because
   * the cell in question has left edit mode so you only see the cell highlight red but the message is not displayed. This test is for a 
   * specific workaround that has been implemented to force the cell that has just failed validation to be put back into edit mode. 
   */
  it('should force edit of cells that have failed validation so that error messages are always visible', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.editCell = jasmine.createSpy('editCell');

    subject.initialize(<any>dataGridStub, newRowOptionsStub);
    subject.setDataSource([]);

    // Act
    const failArgs = { key: { rowIndex: 0 }, isValid: false, brokenRules: [{ isValid: false, columnIndex: 1 }] };
    dataGridStub.instance.onRowValidating(failArgs);

    expect(subject.dataGrid.instance.editCell).toHaveBeenCalledWith(0, 1);
  });

  describe('New Row', () => {

    describe('Adding', () => {

      it('should add a new row using the default values provided and return the id that was generated', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        newRowOptionsStub.newRowData = { description: null, quantity: 0 };
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        const insertedId = subject.addRow();

        // Assert
        expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({
          description: null, quantity: 0
        }
        ));
        expect(insertedId).toBeDefined();
      });

      it('should add another new row if all required fields for the current row are valid, i.e have been filled in.', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });
        newRowOptionsStub.newRowData = { description: null, category: null }

        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
        requiredRuleFake.validationCallback({ data: addedRowData }); // Will mark all required fields as valid.

        // Act
        subject.addRow();

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);
      });

      it('should NOT add another new row if any required fields for the current new row are not valid', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const descriptionRuleFake = { type: 'custom', validationCallback: (e) => true };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
          if (dataField === 'description') return ({ visibleIndex: 0, validationRules: [descriptionRuleFake] });
          if (dataField === 'category') return ({ visibleIndex: 1, validationRules: [{}] }); // having a rule marks field as required but we dont need the callback.
        });
        newRowOptionsStub.newRowData = { description: null, category: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });

        descriptionRuleFake.validationCallback({ data: addedRowData }); // 1 of 2 fields valid

        // Act
        subject.addRow();

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
      });

      it('should NOT add another new row if any fields for an existing row are not valid', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        dataGridStub.instance.getRowElement = () => {
          return [{ getElementsByClassName() { return ({ 0: { } }) } }]; // Fake identify existing row as invalid.
        };
        newRowOptionsStub.newRowData = { description: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, [
          { id: '1', description: 'existing item' }
        ]);

        // Act
        subject.addRow();

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
      });

      it('should emit a row as "added" ONLY once all required field validations have passed', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const descriptionRequiredRule = { type: 'custom', validationCallback: (e) => (true) };
        const categoryRequiredRule = { type: 'custom', validationCallback: (e) => (true) };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
          if (dataField === 'description') return { visibleIndex: 0, validationRules: [descriptionRequiredRule] };
          if (dataField === 'category') return { visibleIndex: 1, validationRules: [categoryRequiredRule] };
        });

        newRowOptionsStub.newRowData = { description: null, category: null };
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
        descriptionRequiredRule.validationCallback({ data: addedRowData }); // 1 of 2 fields are valid.

        let descriptionUpdate = {
          key: { id: addedRowData.id },
          oldData: { description: null, category: null },
          newData: { description: 'description' },
        }
        dataGridStub.instance.onRowUpdating(descriptionUpdate); // Should not emit

        categoryRequiredRule.validationCallback({ data: addedRowData }); // 2 of 2 fields are valid.
        const categoryUpdate = {
          key: { id: addedRowData.id },
          oldData: { description: 'description', category: null },
          newData: { category: 'category' },
        }
        dataGridStub.instance.onRowUpdating(categoryUpdate); // Should emit.

        const emits = []
        subject.rowAdded$.subscribe((added) => emits.push(added));
        expect(emits.length).toEqual(1);
      });
    });

    describe('Validation', () => {
      /**
       * When adding a row that contains empty values those fields will fail validation when editing of them begins if they are also required fields.
       * This test is to ensure we are overriding the validation to avoid displaying an error message.
       */
      it('should NOT display required validation errors when editing a cell that is blank', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        const requiredRuleFake = { type: 'custom', validationCallback: (e) => (false) };

        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
          if (dataField === 'description' || dataField == 'quantity') {
            return { validationRules: [requiredRuleFake] };
          }
        });
        newRowOptionsStub.newRowData = { description: null, quantity: null };
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });

        // Act
        // Simulate grid behavior that executes validation rule callback on edit. Our fake is setup to fail but this should be overidden and pass.
        let isValid = requiredRuleFake.validationCallback({ data: addedRowData });
        expect(isValid).toBeTruthy();
      });

      it('should NOT display required validation errors when editing a blank cell after having deleted a row.', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        const requiredRuleFake = { type: 'custom', validationCallback: (e) => (false) };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
          if (dataField === 'description') { return { validationRules: [requiredRuleFake] }; }
        });
        newRowOptionsStub.newRowPosition = 'bottom';
        newRowOptionsStub.newRowData = { description: null };
        subject.initialize(<any>dataGridStub, newRowOptionsStub,
          [{ id: '1', description: 'exisiting item' }]
        );

        const existingRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: existingRowData });
        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[1];
        dataGridStub.instance.onRowPrepared({ rowIndex: 1, data: addedRowData });
        dataGridStub.instance.onRowRemoved({ key: existingRowData });

        // Act
        // Simulate grid behavior that executes validation rule callback on edit. Our fake is setup to fail but this should be overidden and pass.
        let isValid = requiredRuleFake.validationCallback({ data: addedRowData });
        expect(isValid).toBeTruthy();
      });

      it('should display validation errors for a new row that has become valid, and then subsequently edited to be invalid.', fakeAsync(() => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        let validateCount = 0;
        const requiredValidationRuleFake = {
          type: 'custom', validationCallback: (e) => {
            return ++validateCount === 1 ? true : false // first call we want to pass the second fail.
          }
        };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRuleFake] }));
        newRowOptionsStub.newRowData = { description: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];

        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
        requiredValidationRuleFake.validationCallback({ data: addedRowData }) // Validate true on first call, all fields are valid.

        // Act
        const isValid = requiredValidationRuleFake.validationCallback({ data: addedRowData }) // Validate false on second call.

        // Assert
        expect(isValid).toBeFalsy(); // Should fail validation even though it was a new row.
      }));
    });

    describe('Positioning', () => {

      it('should add the new row to the top of the grid when configured with the new row position of "top"', () => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        newRowOptionsStub.newRowPosition = 'top';
        dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');

        // Act
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        subject.addRow();

        // Assert
        // Check that the hidden inserted column was created and the data marked as inserted.
        expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'asc', sortIndex: 0, visible: false });
        expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();

      });

      it('should maintain the adding of the new row to the top regardless of a user sort being specified', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] });
        newRowOptionsStub.newRowPosition = 'top';
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        dataGridStub.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Sort order set on a column

        // Assert
        // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
        expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("inserted", { sortOrder: "asc", sortIndex: 0 });
      });

      it('should add the new row to the bottom of the grid when configured with the new row position of "bottom"', () => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        newRowOptionsStub.newRowPosition = 'bottom';
        dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        subject.addRow();

        // Assert
        expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
        expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'desc', sortIndex: 0, visible: false });
      });

      it('should maintain the adding of the new row to the bottom regardless of a user sort being specified', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] });
        newRowOptionsStub.newRowPosition = 'bottom';
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        dataGridStub.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Sort order set on a column

        // Assert
        // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
        expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("inserted", { sortOrder: "desc", sortIndex: 0 });
      });

      it('should ONLY have the latest new row being displayed at the new row position', () => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        subject.addRow();

        // Act
        subject.addRow(); // Adding a row marks all others an no longer inserted.

        // Assert
        expect(subject.dataGrid.dataSource[0].inserted).toBeFalsy();
        expect(subject.dataGrid.dataSource[1].inserted).toBeTruthy();
      });

      /**
       * When a new row is put into edit mode we don't have a specific hook for when they have finished editing. Instead we wait for a period of time 
       * to elapse with no further edits to signal that the edit has finished. A user tabbing and clicking between cells will not not hit the cutoff
       */
      it('should keep the new row at the specified position until row editing has finished and all columns are valid when the user is sorting on a column', fakeAsync(() => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const descriptionValidationRule = { type: 'custom', validationCallback: (e) => true };
        const quantityValidationRule = { type: 'custom', validationCallback: (e) => true };

        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField: string) => {
          if (dataField == 'description') return { visibleIndex: 0, validationRules: [descriptionValidationRule] }
          if (dataField == 'quantity') return { visibleIndex: 1, validationRules: [quantityValidationRule] }
        });
        dataGridStub.instance.refresh = jasmine.createSpy('refresh');
        newRowOptionsStub.newRowData = { id: null, description: null, quantity: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        subject.addRow();
        const addedRowData = subject.dataGrid.dataSource[0];

        // Begin editing first column, wait less than 1 second, make sure the "inserted" flag is still present.
        dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
        tick(700);
        expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();

        // Finish editing first column with valid data making 1 of the 2 columns valid.
        // Wait longer than 1 second, make sure "inserted" flag is still present.
        descriptionValidationRule.validationCallback({ data: addedRowData }); // 1 of 2 valid.
        dataGridStub.instance.onRowPrepared({ isEditing: false, rowIndex: 0, data: addedRowData });
        tick(1001);
        expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();


        // Editing second column
        dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
        quantityValidationRule.validationCallback({ data: addedRowData }); // 2 of 2 valid
        dataGridStub.instance.onRowPrepared({ isEditing: false, rowIndex: 0, data: addedRowData });
        tick(1001);

        // No further edits have been made within the cutoff period
        // All columns should be valid.
        // Check "inserted" flag has been removed resulting in the record being sorted.
        expect(subject.dataGrid.dataSource[0]['inserted']).toBeFalsy();
        expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
      }));

      it('should scroll the new row item into view ONLY when the new row position is set to bottom and it has not been scrolled to before', fakeAsync(() => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        dataGridStub.instance.columnOption = () => ({ visibleIndex: 0 });
        newRowOptionsStub.autoAddNewRow = true;
        newRowOptionsStub.newRowPosition = 'bottom'
        subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1' }]);

        subject.addRow();

        const scrollToSpy = jasmine.createSpy('scrollTo');
        const args = {
          component: {
            getScrollable: () => ({ scrollTo: scrollToSpy, scrollHeight: () => 1 })
          }
        };
        dataGridStub.instance.onContentReady(args);

        tick(255); // Scroll is in a timeout.
        dataGridStub.instance.onContentReady(args);

        expect(scrollToSpy).toHaveBeenCalledTimes(1);

      }));
    });

    describe('Auto Insert Mode', () => {
      it('should create an inital new row with the default values provided', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        newRowOptionsStub.newRowData = { description: null, quantity: 0 };
        newRowOptionsStub.autoAddNewRow = true;

        // Act
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Assert
        expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({ description: null, quantity: 0 }));
      });

      it('should NOT create an inital new row when auto add is disabled', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        newRowOptionsStub.newRowData = { description: null, quantity: 0 };
        newRowOptionsStub.autoAddNewRow = false;

        // Act
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toEqual(0);
      });

      it('should re-create a new row with default values when the current new row is not valid and has been deleted', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        const requiredValidationRule = { type: 'custom', validationCallback: (e) => { return false; } };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((property) => {
          if (property === 'description') return ({ visibleIndex: 0, validationRules: [{ requiredValidationRule }] })
          return [];
        });
        newRowOptionsStub.newRowData = { id: null, description: null };
        newRowOptionsStub.autoAddNewRow = true;

        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        const addedId = subject.dataGrid.dataSource[0].id;
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });
        requiredValidationRule.validationCallback({ data: { id: addedId } });
        subject.dataGrid.dataSource[0].description = 'new row edit';

        // Act
        dataGridStub.instance.onRowRemoved({ key: subject.dataGrid.dataSource[0] }) // Grid passes the row data as the key.

        // Assert
        expect(subject.dataGrid.dataSource[1]).toEqual(jasmine.objectContaining({ description: null }));
      });

      it('should maintain a new row with default values when the current new row is discarded by pressing escape', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        newRowOptionsStub.newRowData = { description: null };
        newRowOptionsStub.autoAddNewRow = true;

        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        const autoInsertedId = subject.dataGrid.dataSource[0].id;
        dataGridStub.instance.onRowPrepared({ isEditing: true, data: { id: autoInsertedId }, rowIndex: 0 });
        subject.dataGrid.dataSource[0].description = 'new row edit';

        // Act
        dataGridStub.instance.onKeyDown({ event: { key: 'Escape' } });

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toEqual(1);
        expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({ description: null }));
      });

      it('should automatically add another new row with default values AFTER the current validated new row has been emitted', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        const requiredValidationRule = { type: 'custom', validationCallback: (arg) => true };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ validationRules: [requiredValidationRule] }));

        newRowOptionsStub.autoAddNewRow = true;
        newRowOptionsStub.newRowData = { description: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        const addedItem = subject.dataGrid.dataSource[0]
        dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedItem });
        requiredValidationRule.validationCallback({ data: addedItem });

        // Act
        const addedRowId = subject.dataGrid.dataSource[0].id;
        const updateArgs = {
          key: { id: addedRowId },
          oldData: { id: addedRowId, description: null },
          newData: { description: 'item a' }
        }
        dataGridStub.instance.onRowUpdating(updateArgs);

        // Assert
        expect((<any[]>subject.dataGrid.dataSource).length).toEqual(2);
        expect(subject.dataGrid.dataSource[1]).toEqual(jasmine.objectContaining({ description: null }));
      });

      it('should maintain focus on the current new row as it is being edited when another new row has been auto inserted due to all fields becoming valid', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        const requiredValidationRule = { type: 'custom', validationCallback: (e) => true };

        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRule] }));
        dataGridStub.instance.focus = jasmine.createSpy('focus'),
          dataGridStub.instance.editCell = jasmine.createSpy('editCell'),

          newRowOptionsStub.newRowPosition = 'bottom';
        newRowOptionsStub.autoAddNewRow = true;
        newRowOptionsStub.newRowData = { description: null }

        // Adds a new row. and make it valid for emitting.
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
        const addedRowData = subject.dataGrid.dataSource[0];
        dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
        requiredValidationRule.validationCallback({ data: addedRowData });
        // Emit the new row
        const updateArgs = {
          key: addedRowData,
          oldData: { id: addedRowData.id, description: null },
          newData: { description: 'description' }
        }
        dataGridStub.instance.onRowUpdating(updateArgs); // Causes another new row to be added.

        // Act
        dataGridStub.instance.onContentReady(); // Responsible for putting into edit mode.

        // Assert
        expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
        expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
      });

      it('should disable user sorting of all columns', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] })
        const newRowOptions = new NewRowConfig();
        newRowOptions.autoAddNewRow = true;
        newRowOptions.newRowData = { description: null, category: null };

        subject.initialize(<any>dataGridStub, newRowOptions, []);
        expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description', 'allowSorting', false);
        expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('category', 'allowSorting', false);
      });

      it('should NOT disable user sorting of all columns when the option to auto insert new rows is disabled', () => {
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((property) => {
          if (property === 'description') return { visibleIndex: 1 }
          if (property === 'category') return { visibleIndex: 2 }
        });
        const newRowOptions = new NewRowConfig();
        newRowOptions.autoAddNewRow = false;
        newRowOptions.newRowData = { description: null, category: null };

        subject.initialize(<any>dataGridStub, newRowOptions, []);
        expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith(1, 'allowSorting', false);
        expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith(2, 'allowSorting', false);
      });
    });

    describe('Automatic Edit Mode of First Column', () => {
      it('should NOT put the first cell of an existing row into edit mode when loaded', fakeAsync(() => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
          dataGridStub.instance.focus = jasmine.createSpy('focus'),
          dataGridStub.instance.editCell = jasmine.createSpy('editCell'),
          subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: 1, description: 'item a' }]);

        // Act
        dataGridStub.instance.onContentReady();
        tick(100);

        // Assert
        expect(dataGridStub.instance.getCellElement).not.toHaveBeenCalled();
        expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
        expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
      }));

      it('should ALWAYS put the first cell of a manually added row into edit mode', fakeAsync(() => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });

        dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
          dataGridStub.instance.focus = jasmine.createSpy('focus'),
          dataGridStub.instance.editCell = jasmine.createSpy('editCell'),
          newRowOptionsStub.newRowData = { description: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        subject.addRow();
        dataGridStub.instance.onContentReady();
        tick(100);

        // Assert
        expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(0, 0);
        expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
        expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0, 0);
      }));

      it('should ONLY put the first cell of an auto added new row into edit mode when inserted and no other rows exist', fakeAsync(() => {
        // Arrange
        const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

        const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
        dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });

        dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
          dataGridStub.instance.focus = jasmine.createSpy('focus'),
          dataGridStub.instance.editCell = jasmine.createSpy('editCell'),
          newRowOptionsStub.autoAddNewRow = true;
        newRowOptionsStub.newRowData = { description: null }
        subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

        // Act
        subject.addRow();
        dataGridStub.instance.onContentReady();
        tick(100);

        // Assert
        expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(0, 0);
        expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
        expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0, 0);
      }));
    });
  });

  describe('Edit Row, Cell Editing', () => {
    it('should be configured to select all text within the cell when you start editing', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      // Act
      subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

      // Assert
      expect(subject.dataGrid.editing.selectTextOnEditStart).toBeTruthy();
    });

    it('should emit the updated row with the modified properties', fakeAsync(() => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' }
      ]);

      // Act
      const updateArgs = {
        key: { id: '2' },
        oldData: { id: '2', description: 'item b' },
        newData: { id: '2', description: 'item b edit' }
      }
      dataGridStub.instance.onRowUpdating(updateArgs);

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual({ id: '1', description: 'item a' });
      expect(subject.dataGrid.dataSource[1]).toEqual({ id: '2', description: 'item b edit' });

      const emits = [];
      subject.rowUpdated$.subscribe((updated) => emits.push(updated));
      expect(emits[0].id).toEqual('2');
      expect(emits[0].description).toEqual('item b edit');
    }));

    it('should still emit updates after editing an existing row when there is a default new row present but not filled in.', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
      ]);
      subject.addRow();

      // Act
      const updateArgs = {
        key: { id: '1' },
        oldData: { id: '1', description: 'item a' },
        newData: { id: '1', description: 'item a edit' }
      }
      dataGridStub.instance.onRowUpdating(updateArgs);

      // Assert
      const emits = [];
      subject.rowUpdated$.subscribe((updated) => emits.push(updated));
      expect(emits[0].id).toEqual('1');
    });

    it('should always validate required fields by calling the original callback for existing row.', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (e) => false };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRule] }));
      subject.initialize(<any>dataGridStub, newRowOptionsStub,
        [{ id: '1', description: 'item a' }]
      );

      // Act
      const isValid = requiredValidationRule.validationCallback({ data: { id: '1' } })

      // Assert
      expect(isValid).toBeFalsy();
    });
  });

  describe('Delete Row', () => {
    it('should ignore requests to remove a row that does not exist and report that the delete was not successfull', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1' }]);

      // Act
      const success = subject.deleteRow('X');

      expect(success).toBeFalsy();
      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });

    it('should cancel any current edits when deleting the row', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.cancelEditData = jasmine.createSpy('cancelEditData');
      dataGridStub.instance.getRowIndexByKey = () => { return 1; }
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' },
      ]);
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: { id: '2' } });

      // Act
      const success = subject.deleteRow('2');

      // Assert
      expect(success).toBeTruthy();
      expect(dataGridStub.instance.cancelEditData).toHaveBeenCalled();
    });

    it('should request to remove the correct row from the grid for the specified id', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.getRowIndexByKey = () => { return 1; }
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' },
      ]);
      dataGridStub.instance.deleteRow = jasmine.createSpy('deleteRow');

      // Act
      subject.deleteRow('2');

      // Assert
      expect(dataGridStub.instance.deleteRow).toHaveBeenCalledWith(1); // deleteRow takes the row index
    });

    it('should report the delete was succesfull by returning the deleted id', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.getRowIndexByKey = () => { return 0; }
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
      ]);
      // Act
      const success = subject.deleteRow('1');

      // Assert
      expect(success).toEqual('1');
    });

    it('should ONLY reset a new row when pressing "Escape" Key and the user is editing a new row', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowData = { description: null }
      newRowOptionsStub.newRowPosition = 'bottom';
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'existing-item'}]);
      const existingRowData = subject.dataGrid.dataSource[0];

      subject.addRow();
      const newRowData = subject.dataGrid.dataSource[1]
      // Act - Existing row with Escape key
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: existingRowData });
      dataGridStub.instance.onKeyDown({ event: { key: 'Escape' } });
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);

      // Act - New row with non Escape key
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: newRowData });
      dataGridStub.instance.onKeyDown({ event: { key: 'X' } });
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);

      // Act - New row with Escape Key
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: newRowData });
      dataGridStub.instance.onKeyDown({ event: { key: 'Escape' } });
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);

    });

    it('should NOT emit as deleted when deleting a new row that has not passed required validation', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (e) => { return false; } };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(() => {
        return ({ visibleIndex: 0, validationRules: [ requiredValidationRule ] })
      });
      newRowOptionsStub.newRowData = { description: null };
      subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
      subject.addRow();
      const addedRowData = subject.dataGrid.dataSource[0];

      requiredValidationRule.validationCallback({ data: addedRowData }); // Invalidate row
      dataGridStub.instance.onRowRemoved({ key: addedRowData });

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });

    it('should emit as deleted when deleting a new row that has passed required validation', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (e) => { return true; } };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(() => {
        return ({ visibleIndex: 0, validationRules: [ requiredValidationRule ] })
      });

      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
      subject.addRow();
      const addedRowData = subject.dataGrid.dataSource[0];

      requiredValidationRule.validationCallback({ data: addedRowData }); // Make the row valid.
      dataGridStub.instance.onRowRemoved({ key: addedRowData });

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      
      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(addedRowData);
      
    });

    it('should emit as deleted when deleting an existing row', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item-a'}]);

      dataGridStub.instance.onRowRemoved({ key: { id: '1', description: 'item-a'} });

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({ id: '1', description: 'item-a'});
    });
  });

  describe('Hot Updates', () => {
    it('should apply the update to the local item so that the latest changes are reflected and report the update was successfull', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a', price: 5, quantity: 1, total: 0 },
        { id: '2', description: 'item b', price: 10, quantity: 1, total: 0 },
      ]);
      const serverItem = { id: '2', description: 'item b', price: 10, quantity: 1, total: 10 };

      // Act
      const success = subject.applyHotUpdate('2', (currentItem) => {
        currentItem.total = serverItem.total;
        return currentItem;
      });

      // Assert
      expect(success).toBeTruthy();
      expect(subject.dataGrid.dataSource[1].total).toEqual(10);
    });

    it('should NOT apply any updates if the item for the specified id does not exist and report the update was not succesfull', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(<any>dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a', price: 5, quantity: 1, total: 0 }
      ]);

      const updateSpy = jasmine.createSpy();
      // Act
      const success = subject.applyHotUpdate('X', updateSpy);

      // Assert
      expect(success).toBeFalsy();
      expect(updateSpy).not.toHaveBeenCalled();
    });
  });
});