import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { GridRowManagerService, NewRowConfig } from "./grid-row-manager.service";

describe('Grid Data Source Service', () => {

  let dataGridStub;
  let newRowOptionsStub: NewRowConfig<any>
  beforeEach(() => {
    newRowOptionsStub = {
      newRowPosition: 'top',
      newRowItemTemplate: { id: undefined }
    };
    dataGridStub = <any>{ 
      dataSource: undefined, 
      instance: { 
        onRowValidating: null,
        onEditorPreparing: null,
        onCellPrepared: null,
        editCell: ()=> {},
        on: ()=> {}, 
        addColumn: ()=> {}, 
        columnOption: ()=> ({ validationRules: [] }),
        refresh: null
      } 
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
  
  it('should throw an error if the provided datagrid is not defined or has not yet been initialized', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    expect(() => subject.initialize(null, <any>{})).toThrow();
    expect(() => subject.initialize(<any>{ instance: null }, <any>{})).toThrow();
  });

  it('should check that only validation rules that can be overidden have been defined on columns where the new row data is null', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
    dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [{ type: 'required' }] });
    const newRowOptions = new NewRowConfig();
    newRowOptions.newRowItemTemplate = { id : '1', description: null };
    expect(() => subject.initialize(dataGridStub, newRowOptions)).toThrow();
    expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description');
  });

  it('should check that a grid instance has been provided before allowing the datasource to be set', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(() => subject.setDataSource([{}])).toThrow();
  });

  it('should allow setting of the grids datasource once initalized', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    subject.initialize(dataGridStub, newRowOptionsStub);
    subject.setDataSource([{}]);

    // Assert
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  });

  it('should set the grids datasource when specified as part of the initialization', ()=> {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    // Act
    subject.initialize(dataGridStub, newRowOptionsStub, [{}]);

    // Assert
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  });

  it('should set the grids datasource to be a copy of the data provided', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    subject.initialize(dataGridStub, newRowOptionsStub);
    const sourceItems = [{}];

    // Act
    subject.setDataSource([{}]);

    // Assert
    expect(subject.dataGrid.dataSource).not.toBe(sourceItems);
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  })

  it('should stop listening for cell edit events when the grid has been disposed of', ()=> {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    // Act
    subject.initialize(dataGridStub, newRowOptionsStub, []);
    expect(()=> dataGridStub.ngOnDestroy()).not.toThrow();
  });

  /**
   * The grid will occasionally not show the validation errors for a cell that has failed validation, usually it is because
   * the cell in question has left edit mode so you only see the cell highlight red but the message is not displayed. This test is for a 
   * specific workaround that has been implemented to force the cell that has failed validation to be put into edit mode. 
   * */
  it('should force edit of cells that fail validation so that error messages are always visible', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.on = (name: string, event) => {
      if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event; // event should be hooked up.
    };
    dataGridStub.instance.editCell = jasmine.createSpy('editCell');
    
    subject.initialize(dataGridStub, newRowOptionsStub);
    subject.setDataSource([]);

    // Act
    dataGridStub.instance.onRowValidating({ 
      isValid: false, key: { rowIndex: 0 }, 
      brokenRules: [{ isValid: false, columnIndex: 1 }] 
    });

    expect(subject.dataGrid.instance.editCell).toHaveBeenCalled();
  });

  describe('Add New Row', () => {
    it('should add a new row using the values from the provided row templateand return the id that was generated for the item', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowItemTemplate = { id: null, description: null, quantity: 0 };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      const insertedId = subject.addRow();

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining(
        {
          description: null, quantity: 0
        }
      ));
      expect(insertedId).toBeDefined();
    });

    /**
     * When adding a row we automatically put the first cell of the row into edit mode, that cell will fail any validation rules that have been specified.
     * This test is to ensure we skip validation and avoid displaying an error messages when we first add the row in edit mode.
     * */
    it('should add a new row that will NOT fail validation when inserted by overriding the validation for required cells that are blank when added', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const validationSpy = jasmine.createSpy('validationCallback').and.returnValue(false);
      const descriptionValidationRuleFake = { type: 'custom', validationCallback: validationSpy };

      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
        return dataField === 'description' ? { validationRules: [descriptionValidationRuleFake] } : undefined;
      });
      newRowOptionsStub.newRowItemTemplate = { id: null, description: null, quantity: 0 };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      const isValid = descriptionValidationRuleFake.validationCallback();

      // Assert
      expect(isValid).toBeTruthy();
    });

    it('should add a new row that will validate once edited by calling the original validation function', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const validationSpy = jasmine.createSpy('validationCallback').and.returnValue(false);
      const descriptionValidationRule = { type: 'custom', validationCallback: validationSpy };

      dataGridStub.instance.on = (name: string, event) => {
        if(name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
        if(name === 'cellPrepared') dataGridStub.instance.onCellPrepared = event;
      };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
        return dataField === 'description' ? { validationRules: [descriptionValidationRule] } : undefined;
      })
      newRowOptionsStub.newRowItemTemplate = { id: null, description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      
      // Simulate the edit of the added row for first time
      dataGridStub.instance.onCellPrepared({ isEditing: true });
      const editArgs = { parentType: "dataRow", row: { data: { inserted: true} }, editorOptions: { onFocusOut: null } };
      dataGridStub.instance.onEditorPreparing(editArgs);
      editArgs.editorOptions.onFocusOut({});

      // We should no longer be bypassing validation as an edit has occured so validation should fail.
      const isValid = descriptionValidationRule.validationCallback();

      // Assert
      expect(isValid).toBeFalsy();
    });

    it('should add another new row if the current row being added is in a VALID state', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event; // event should be hooked up.
      };

      newRowOptionsStub.newRowItemTemplate = { id: null, description: 'item a', quantity: 0 }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      subject.addRow();
      dataGridStub.instance.onRowValidating({ key: { inserted: true }, isValid: true }); // Simulate validation by grid which should mark the new row as valid.

      // Act
      subject.addRow(); // 

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);
    });

    it('should NOT add another new row if the current row being added is in an INVALID state', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      let rowValidatingCallback
      
      dataGridStub.instance.on = (name: string, callback) => {
        if (name === 'rowValidating') rowValidatingCallback = callback; // Grid rowValidating should be hooked up.
      };
      newRowOptionsStub.newRowItemTemplate = { id: null, description: null, quantity: 0 }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      subject.addRow();
      rowValidatingCallback({ key: { inserted: true }, isValid: false, brokenRules: [{ isValid: false, columnIndex: 0 }] }); // Mark the current new row as invalid.

      // Act
      subject.addRow();

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
    });

    it('should put the first cell of the new row into edit mode when adding for the first time', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
      dataGridStub.instance.focus = jasmine.createSpy('focus'),
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'cellPrepared') dataGridStub.instance.onCellPrepared = event; // Event should be hooked up.
      },
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      dataGridStub.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } })

      // Assert
      expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(0, 0);
      expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
      expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0, 0);
    });

    // When we add a new row we bypass validation, this test is to make sure we display validation failures after editing
    // by forcing the row to be put back into edit mode if invalid which will cause cell validation event to trigger.
    it('should put a new row that has been edited but is invalid BACK into edit mode so that validation will occur', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      dataGridStub.instance.on = (name: string, event) => {
        if(name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
        if(name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
        if(name === 'cellPrepared') dataGridStub.instance.onCellPrepared = event;
      };
      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ });
      dataGridStub.instance.focus=jasmine.createSpy('focus');
      dataGridStub.instance.editCell= jasmine.createSpy('editCell');
      
      newRowOptionsStub.newRowItemTemplate = { description: null };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      // Add the row
      subject.addRow();

      // Simulate edit of the added row for first time.
      dataGridStub.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } }) 
      const editArgs = { parentType: "dataRow", row: { data: { inserted: true} }, editorOptions: { onFocusOut: null } };
      dataGridStub.instance.onEditorPreparing(editArgs);
      editArgs.editorOptions.onFocusOut({});

      // Fail validation and simulate cell rendering
      dataGridStub.instance.onRowValidating({key: { inserted: true}, brokenRules: [{ columnIndex: 0}], isValid: false});
      dataGridStub.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } }) 

      // Assert
      expect(dataGridStub.instance.getCellElement).toHaveBeenCalledTimes(2);
      expect(dataGridStub.instance.focus).toHaveBeenCalledTimes(2);
      expect(dataGridStub.instance.editCell).toHaveBeenCalledTimes(3); // after we force the edit of the cell the validation will also edit.
    });

    it('should NOT try to put a new row cell into edit mode if it is already currently editing', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement');
      dataGridStub.instance.focus = jasmine.createSpy('focus');
      dataGridStub.instance.editCell = jasmine.createSpy('editCell');
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'cellPrepared') dataGridStub.instance.onCellPrepared = event;
      }
      newRowOptionsStub.newRowItemTemplate = { description: null };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      dataGridStub.instance.onCellPrepared({ isEditing: true, rowIndex: 0, columnIndex: 0, data: { inserted: true } })

      // Assert
      expect(dataGridStub.instance.getCellElement).not.toHaveBeenCalled();
      expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
      expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
    });
  });

  describe('Add New Row, Position', () => {

    it('should add the new row to the top of the grid when configured with the new row position of "top"', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowPosition = 'top';
      dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();

      // Assert
      expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
      expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'asc', sortIndex: 0, visible: false });
    });

    it('should maintain the adding of the new row to the top regardless of a user sort being specified', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'optionChanged') dataGridStub.instance.onOptionChanged = event;
      };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] });
      newRowOptionsStub.newRowPosition = 'top';
      subject.initialize(dataGridStub, newRowOptionsStub, []);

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
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();

      // Assert
      expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
      expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'desc', sortIndex: 0, visible: false });
    });

    it('should maintain the adding of the new row to the bottom regardless of a user sort being specified', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'optionChanged') dataGridStub.instance.onOptionChanged = event;
      };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] });
      newRowOptionsStub.newRowPosition = 'bottom';
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      dataGridStub.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Sort order set on a column

      // Assert
      // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("inserted", { sortOrder: "desc", sortIndex: 0 });
    });

    it('should ONLY have the latest new row being displayed at the new row position', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
      };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      subject.addRow();
      dataGridStub.instance.onRowValidating({ key: { inserted: true }, isValid: true });

      // Act
      subject.addRow();

      // Assert
      expect(subject.dataGrid.dataSource[0].inserted).toBeFalsy();
      expect(subject.dataGrid.dataSource[1].inserted).toBeTruthy();
    });

    /**
     * When a new row is put into edit mode we don't have a specific hook for when they have finished editing. Instead we wait for 1 second
     * to elapse with no further edits to signal that the edit has finished. A user tabbing between cells will not hit the cutoff of a
     * second, a user clicking may be slower but a second should still be sufficient, we can adjust the duration if necessary.
     * */
    it('should keep the new row at the specified grid position until editing has finished when the user is sorting on a column', fakeAsync(() => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.on = (name: string, event) => {
        // events should be hooked up.
        if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
        else if (name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
      }
      dataGridStub.instance.refresh = jasmine.createSpy('refresh');
      newRowOptionsStub.newRowItemTemplate = { id: null, description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      subject.addRow();
      dataGridStub.instance.onRowValidating({ key: { inserted: true }, isValid: true });

      const editorArgs = {
        parentType: "dataRow",
        index: 1,
        row: { data: { inserted: true } },
        editorOptions: {
          onFocusIn: null,
          onFocusOut: null
        }
      }
      dataGridStub.instance.onEditorPreparing(editorArgs);
      const fakeFocusInArgs = { element: { querySelector: () => { return { select() { } } } } };

      // Begin editing, wait less than 1 second and make sure "inserted" flag is still present to maintain position"
      editorArgs.editorOptions.onFocusIn(fakeFocusInArgs);
      tick(700);
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();

      // Finish editing, then start edit again and make sure "inserted" flag is still present to maintain position"
      // This is simulating the user tabbing or clicking between cells.
      editorArgs.editorOptions.onFocusOut();
      tick(500);
      editorArgs.editorOptions.onFocusIn(fakeFocusInArgs);
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();

      // Finish editing again, this time with no further edits.
      tick(50); // Simulate some time taken for user edit.
      editorArgs.editorOptions.onFocusOut();
      tick(1001);

      // No further edits have been made within the cutoff period of 1 second, check "inserted" flag has been removed so record will be sorted.
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeFalsy();
      expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
    }));
  });

  describe('Edit Row, Cell Edit', () => {
    it('should select all text when you start editing', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
  
      dataGridStub.instance.on = (name: string, event) => {
        if (name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event; // Grid event should be hooked up.
      };
      subject.initialize(dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);

      // Act
      const editorArgs = { editorOptions: { onFocusIn: null }, parentType: 'dataRow', row: { data: {} } };
      dataGridStub.instance.onEditorPreparing(editorArgs);
      const selectInputSpy = jasmine.createSpy('select');
      const focusArgs = { element: { querySelector: jasmine.createSpy().and.returnValue({ select: selectInputSpy }) } };
      editorArgs.editorOptions.onFocusIn(focusArgs);

      // Assert
      expect(focusArgs.element.querySelector).toHaveBeenCalledWith('.dx-texteditor-input');
      expect(selectInputSpy).toHaveBeenCalled();
    });

    it('should update the correct item with the modified properties and emit the updated item', fakeAsync(() => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.on = (name: string, event) => {
        { if(name === 'rowUpdating') dataGridStub.instance.onRowUpdating = event };
      };
      subject.initialize(dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' }
      ]);
      
      // Act
      const updateArgs = {
        key: { id: '2'},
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
  });

  describe('Delete Row', ()=> {
    it('should ignore request to remove a row that does not exist and report that the delete was not successfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(dataGridStub, newRowOptionsStub, [{ id: '1'}]);

      // Act
      const success = subject.deleteRow('X');

      expect(success).toBeFalsy();
      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });

    it('should remove the existing row from the grid for a valid id, emit the deleted item and report the delete was successfull', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(dataGridStub, newRowOptionsStub, [
        { id: '1', description: 'item a'},
        { id: '2', description: 'item b'},
      ]);

      // Act
      const success = subject.deleteRow('2');

      // Assert
      expect(success).toBeTruthy();
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
      expect((<any[]>subject.dataGrid.dataSource[0].id)).toEqual('1');

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(1);
      expect(emits[0].id).toEqual('2');
    });

    it('should remove the new row and NOT emit the deleted item when deleting a new row that has not yet been saved', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      const success = subject.deleteRow(subject.dataGrid.dataSource[0].id);
      
      // Assert
      expect(success).toBeTruthy();
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(0);

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });

    it('should remove the row and NOT emit any changes when deleting a new row that has not yet been saved on "Escape" key pressed ONLY', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      dataGridStub.instance.on = (eventName, event)=> { if(eventName === 'keyDown') dataGridStub.instance.onKeyDown = event };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act/Assert
      subject.addRow();
      dataGridStub.instance.onKeyDown({ event: { key: 'X'}});
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
      
      dataGridStub.instance.onKeyDown({ event: { key: 'Escape'}});
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(0);

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });
  });

  describe('Hot Updates', ()=> {
    it('should apply the update to the local item so that the latest changes are reflected and report the update was successfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      subject.initialize(dataGridStub, newRowOptionsStub, [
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

    it('should NOT apply any updates if the item for the specified id does not exist and report the update was not succesfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.initialize(dataGridStub, newRowOptionsStub, [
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