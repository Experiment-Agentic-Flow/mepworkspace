import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { GridRowManagerService } from "./grid-row-manager.service";

describe('Grid Data Source Service', () => {

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [],
      providers: [GridRowManagerService],
    });
  });

  it('should create', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(subject).toBeTruthy();
  });
  
  it('should throw an error if the datagrid is not defined or has not yet been initialised', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    expect(() => subject.initialize(null)).toThrow();
    expect(() => subject.initialize(<any>{ instance: null })).toThrow();
  });

  it('should check that only validation rules that can be overidden have been defined on the first column that is to be put into edit mode for a new row', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    const gridStub = <any>{
      instance: {
        on: () => { },
        addColumn: jasmine.createSpy('addColumn'),
        columnOption: jasmine.createSpy('columnOption').and.returnValue({ validationRules: [{ type: 'required' }] }) // Un-supported validation rule.
      }
    };

    expect(() => subject.initialize(gridStub)).toThrow()
    expect(gridStub.instance.columnOption).toHaveBeenCalledWith(0);
  });

  it('should check a grid instance has been provided before allowing the datasource to be set', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(() => subject.setDataSource([{}])).toThrow();
  });

  it('should set the grids datasource when specified as part of the initialization', ()=> {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    const gridStub = <any>{
      instance: {
        on: () => { },
        addColumn: ()=>{},
        columnOption: ()=>{ return { validationRules: [] }; }
      }
    };

    // Act
    subject.initialize(gridStub, [{}]);

    expect(subject.dataGrid.dataSource).toEqual([{}]);
  });

  it('should set the grids datasource to be a copy of the data provided', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    const dataGrid = <any>{ dataSource: undefined, instance: { on: ()=> {}, addColumn: ()=> {}, columnOption: ()=> ({ validationRules: [] }) } };
    subject.initialize(dataGrid);
    const sourceItems = [{}];

    // Act
    subject.setDataSource([{}]);

    // Assert
    expect(subject.dataGrid.dataSource).not.toBe(sourceItems);
    expect(subject.dataGrid.dataSource).toEqual([{}]);
  })

  it('should stop listening for cell edit events when the grid has been disposed of', ()=> {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    const gridStub = <any>{
      ngOnDestroy: null,
      instance: {
        on: () => { },
        addColumn: ()=>{},
        columnOption: ()=>{ return { validationRules: [] }; }
      }
    };

    // Act
    subject.initialize(gridStub, []);
    expect(()=> gridStub.ngOnDestroy()).not.toThrow();
  });

  /**
   * The grid will occasionally not show the validation errors for a cell that has failed validation, usually it is because
   * the cell in question has left edit mode so you only see the cell highlight red but the message is not displayed. This test is for a 
   * specific workaround that has been implemented to force the cell that has failed validation to be put into edit mode. 
   * */
  it('should force edit of cells that fail validation so that error messages are always visible', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    const dataGrid = <any>{
      dataSource: undefined,
      instance: {
        onRowValidating: null,
        on: (name: string, event) => {
          if (name === 'rowValidating') dataGrid.instance.onRowValidating = event; // event should be hooked up.
        },
        addRow: () => { },
        addColumn: () => { },
        columnOption: () => ({ validationRules: [] }),
        editCell: jasmine.createSpy('editCell')
      }
    }
    subject.initialize(dataGrid);
    subject.setDataSource([]);

    // Act
    dataGrid.instance.onRowValidating({ 
      isValid: false, key: { rowIndex: 0 }, 
      brokenRules: [{ isValid: false, columnIndex: 1 }] 
    });

    expect(subject.dataGrid.instance.editCell).toHaveBeenCalled();
  });

  describe('Add New Row', () => {
    it('should add a new row using the values from the item provided', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null, quantity: 0 });

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining(
        {
          id: '1', description: null, quantity: 0
        }
      ));
    });

    /**
     * When adding a row we automatically put the first cell of the row into edit mode, that cell will fail any validation rules that have been specified.
     * This test is to ensure we skip validation and avoid displaying an error messages when we first add the row in edit mode.
     * */
    it('should add a new row that will NOT fail validation after being inserted by overriding the validation for the first cell that gets put into edit mode', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const validationSpy = jasmine.createSpy('validationCallback').and.returnValue(false);
      const descriptionValidationRuleFake = { type: 'custom', validationCallback: validationSpy };

      const dataGrid = <any>{
        instance: {
          on: () => { },
          addRow: jasmine.createSpy('addRow'),
          addColumn: () => { },
          columnOption: jasmine.createSpy('columnOption').and.callFake((index) => {
            return index === 0 ? { validationRules: [descriptionValidationRuleFake] } : undefined;
          })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null, quantity: 0 });
      const isValid = descriptionValidationRuleFake.validationCallback();

      // Assert
      expect(isValid).toBeTruthy();
    });

    it('should add a new row that will validate once edited by calling the original validation function', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const validationSpy = jasmine.createSpy('validationCallback').and.returnValue(false);
      const descriptionValidationRule = { type: 'custom', validationCallback: validationSpy };

      const dataGrid = <any>{
        instance: {
          on: (name: string, event) => {
            if(name === 'editorPreparing') dataGrid.instance.onEditorPreparing = event;
            if(name === 'cellPrepared') dataGrid.instance.onCellPrepared = event;
          },
          addRow: jasmine.createSpy('addRow'),
          addColumn: () => { },
          columnOption: jasmine.createSpy('columnOption').and.callFake((index) => {
            return index === 0 ? { validationRules: [descriptionValidationRule] } : undefined;
          })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null });
      
      // Simulate the edit of the added row for first time
      dataGrid.instance.onCellPrepared({ isEditing: true });
      const editArgs = { parentType: "dataRow", row: { data: { inserted: true} }, editorOptions: { onFocusOut: null } };
      dataGrid.instance.onEditorPreparing(editArgs);
      editArgs.editorOptions.onFocusOut({});

      // We should no longer be bypassing validation as an edit has occured so validation should fail.
      const isValid = descriptionValidationRule.validationCallback();

      // Assert
      expect(isValid).toBeFalsy();
    });

    it('should add another new row if the current row being added is in a VALID state', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          onRowValidating: null,
          on: (name: string, event) => {
            if (name === 'rowValidating') dataGrid.instance.onRowValidating = event; // event should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      subject.addRow({ id: '1', description: 'item a', quantity: 0 });
      dataGrid.instance.onRowValidating({ key: { inserted: true }, isValid: true }); // Simulate validation by grid which should mark the new row as valid.

      // Act
      subject.addRow({ id: '2', description: null, quantity: 0 }); // 

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);
    });

    it('should NOT add another new row if the current row being added is in an INVALID state', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      let rowValidatingCallback
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          on: (name: string, callback) => {
            if (name === 'rowValidating') rowValidatingCallback = callback; // Grid rowValidating should be hooked up.
          },
          editCell: () => { },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      subject.addRow({ id: '1', description: null, quantity: 0 });
      rowValidatingCallback({ key: { inserted: true }, isValid: false, brokenRules: [{ isValid: false, columnIndex: 0 }] }); // Mark the current new row as invalid.

      // Act
      subject.addRow({ id: '2', description: null, quantity: 0 }); // 

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
    });

    it('should put the new row into edit mode when adding for the first time', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          getCellElement: jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
          focus: jasmine.createSpy('focus'),
          editCell: jasmine.createSpy('editCell'),
          onCellPrepared: null,
          on: (name: string, event) => {
            if (name === 'cellPrepared') dataGrid.instance.onCellPrepared = event; // Event should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: undefined });
      dataGrid.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } })

      // Assert
      expect(dataGrid.instance.getCellElement).toHaveBeenCalledWith(0, 0);
      expect(dataGrid.instance.focus).toHaveBeenCalledWith({ mockElement: true });
      expect(dataGrid.instance.editCell).toHaveBeenCalledWith(0, 0);
    });

    // When we add a new row we bypass validation, this test is to make sure we do still validate the new row after the inital insertion.
    it('should put a new row that has been edited but is invalid BACK into edit mode so that validation will occur', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          getCellElement: jasmine.createSpy('getCellElement').and.returnValue({ }),
          focus: jasmine.createSpy('focus'),
          editCell: jasmine.createSpy('editCell'),
          onCellPrepared: null,
          on: (name: string, event) => {
            // Events should be hooked up.
            if(name === 'editorPreparing') dataGrid.instance.onEditorPreparing = event;
            if(name === 'rowValidating') dataGrid.instance.onRowValidating = event;
            if(name === 'cellPrepared') dataGrid.instance.onCellPrepared = event;
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      // Add the row
      subject.addRow({ id: '1', description: null });

      // Simulate edit of the added row for first time.
      dataGrid.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } }) 
      const editArgs = { parentType: "dataRow", row: { data: { inserted: true} }, editorOptions: { onFocusOut: null } };
      dataGrid.instance.onEditorPreparing(editArgs);
      editArgs.editorOptions.onFocusOut({});

      // Fail validation and simulate cell rendering
      dataGrid.instance.onRowValidating({key: { inserted: true}, brokenRules: [{ columnIndex: 0}], isValid: false});
      dataGrid.instance.onCellPrepared({ rowIndex: 0, columnIndex: 0, data: { inserted: true } }) 

      // Assert
      expect(dataGrid.instance.getCellElement).toHaveBeenCalledTimes(2);
      expect(dataGrid.instance.focus).toHaveBeenCalledTimes(2);
      expect(dataGrid.instance.editCell).toHaveBeenCalledTimes(3); // after we force the edit of the cell the validation will also edit.
    });

    it('should NOT put the row into edit mode if it is currently editing', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          getCellElement: jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
          focus: jasmine.createSpy('focus'),
          editCell: jasmine.createSpy('editCell'),
          onCellPrepared: null,
          on: (name: string, event) => {
            if (name === 'cellPrepared') dataGrid.instance.onCellPrepared = event; // Event should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: undefined });
      dataGrid.instance.onCellPrepared({ isEditing: true, rowIndex: 0, columnIndex: 0, data: { inserted: true } })

      // Assert
      expect(dataGrid.instance.getCellElement).not.toHaveBeenCalled();
      expect(dataGrid.instance.focus).not.toHaveBeenCalled();
      expect(dataGrid.instance.editCell).not.toHaveBeenCalled();
    });
  });

  describe('Add New Row, Positioning', () => {
    it('should create a hidden sort column that will allow for new rows to be positioned at the top of the grid when specified "top"', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.newRowPosition = "top";
      const gridStub = <any>{
        instance: {
          on: () => { },
          addColumn: jasmine.createSpy('addColumn'),
          columnOption: () => ({ validationRules: [] })
        }
      };
      subject.initialize(gridStub);

      expect(gridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'asc', sortIndex: 0, visible: false });
    });

    it('should create a hidden sort column that will allow for new rows to be positioned at the bottom of the grid when specified "bottom"', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.newRowPosition = "bottom";
      const gridStub = <any>{
        instance: {
          on: () => { },
          addColumn: jasmine.createSpy('addColumn'),
          columnOption: () => ({ validationRules: [] })
        }
      };
      subject.initialize(gridStub);

      expect(gridStub.instance.addColumn).toHaveBeenCalledWith({ dataField: 'inserted', sortOrder: 'desc', sortIndex: 0, visible: false });
    });

    it('should maintain the sort column as the primary sort so that new rows are always inserted at the specified grid position when the user selects a custom sort', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          onOptionChanged: null,
          on: (name: string, event) => {
            if (name === 'optionChanged') dataGrid.instance.onOptionChanged = event; // Event should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] })
        }
      }
      subject.newRowPosition = "top";
      subject.initialize(dataGrid);

      // Act
      dataGrid.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Sort order set on a column

      // Assert
      // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("inserted", { sortOrder: "asc", sortIndex: 0 });

      // Act
      subject.newRowPosition = "bottom";
      dataGrid.instance.onOptionChanged({ fullName: 'description.sortOrder' });

      // Assert
      // maintain the "inserted" column as the primary sort column with sort order desc when position "bottom"
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("inserted", { sortOrder: "asc", sortIndex: 0 });

    });

    it('should add the new row so that it will be displayed at the new row position by flagging the item as "inserted"', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null });

      // Assert
      expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
    });

    it('should ONLY have the latest new row being displayed at the new row position by only ever having a single item flagged as "inserted"', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          onRowValidating: null,
          on: (name: string, event) => {
            if (name === 'rowValidating') dataGrid.instance.onRowValidating = event; // Grid rowValidating should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);
      subject.addRow({ id: '1', description: 'item a' });
      dataGrid.instance.onRowValidating({ key: { inserted: true }, isValid: true });

      // Act
      subject.addRow({ id: '1', description: undefined });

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
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          onEditorPreparing: null,
          onRowValidating: null,
          on: (name: string, event) => {
            // events should be hooked up.
            if (name === 'rowValidating') dataGrid.instance.onRowValidating = event;
            else if (name === 'editorPreparing') dataGrid.instance.onEditorPreparing = event;
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: jasmine.createSpy('columnOption').and.returnValue({ validationRules: [] }),
          refresh: jasmine.createSpy('refresh')
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      subject.addRow({ id: '1', description: 'item a' });
      dataGrid.instance.onRowValidating({ key: { inserted: true }, isValid: true });

      const editorArgs = {
        parentType: "dataRow",
        index: 1,
        row: { data: { inserted: true } },
        editorOptions: {
          onFocusIn: null,
          onFocusOut: null
        }
      }
      dataGrid.instance.onEditorPreparing(editorArgs);
      const fakeFocusInArgs = { element: { querySelector: () => { return { select() { } } } } };

      // Begin editing, wait less than 1 second and make sure "inserted" flag is still present to maintain position"
      editorArgs.editorOptions.onFocusIn(fakeFocusInArgs);
      tick(700);
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();

      // Finish editing, then start edit again within a second and make sure "inserted" flag is still present to maintain position"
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

  describe('Editing, Cell Edit', () => {
    it('should select all text when you start editing', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{
        dataSource: undefined,
        instance: {
          onEditorPreparing: null,
          on: (name: string, event) => {
            if (name === 'editorPreparing') dataGrid.instance.onEditorPreparing = event; // Grid event should be hooked up.
          },
          addRow: () => { },
          addColumn: () => { },
          columnOption: () => ({ validationRules: [] })
        }
      }
      subject.initialize(dataGrid);
      subject.setDataSource([{ id: '1', description: 'item a' }]);

      // Act
      const editorArgs = { editorOptions: { onFocusIn: null }, parentType: 'dataRow', row: { data: {} } };
      dataGrid.instance.onEditorPreparing(editorArgs);
      const selectInputSpy = jasmine.createSpy('select');
      const focusArgs = { element: { querySelector: jasmine.createSpy().and.returnValue({ select: selectInputSpy }) } };
      editorArgs.editorOptions.onFocusIn(focusArgs);

      // Assert
      expect(focusArgs.element.querySelector).toHaveBeenCalledWith('.dx-texteditor-input');
      expect(selectInputSpy).toHaveBeenCalled();
    });

    it('should update the correct item with the modified properties and emit the updated item', fakeAsync(() => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{ 
        instance: { 
          onRowUpdating: null,
          on: (name, event) => { if(name === 'rowUpdating') dataGrid.instance.onRowUpdating = event },
          addRow: ()=>{},
          addColumn: ()=> {},
          columnOption: () => ({ validationRules: [] })
        } 
      }
      subject.initialize(dataGrid);
      subject.setDataSource([
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' }
      ]);
      
      // Act
      const updateArgs = {
        key: { id: '2'},
        oldData: { id: '2', description: 'item b' },
        newData: { id: '2', description: 'item b edit' }
      }
      dataGrid.instance.onRowUpdating(updateArgs);

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual({ id: '1', description: 'item a' });
      expect(subject.dataGrid.dataSource[1]).toEqual({ id: '2', description: 'item b edit' });
      
      const emits = [];
      subject.rowUpdated$.subscribe((updated) => emits.push(updated));
      expect(emits[0].id).toEqual('2');
      expect(emits[0].description).toEqual('item b edit');
    }));
  });

  describe('Deleting', ()=> {
    it('should ignore request to remove a row that does not exist and report that the delete was not successfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([]);

      // Act
      const success = subject.deleteRow('X');

      expect(success).toBeFalsy();
    });

    it('should remove the existing row from the grid for a valid id, emit the deleted item and report the delete was successfull', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([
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
      expect(emits[0].id).toEqual('2');
    });

    it('should remove the new row and NOT emit the deleted item when deleting a new row that has not yet been saved', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{ instance: { addRow: ()=> {}, columnOption: () => ({ validationRules: []}), on: ()=> {}, addColumn:()=> {} } }
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null});
      const success = subject.deleteRow('1');
      
      // Assert
      expect(success).toBeTruthy();
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(0);

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });

    it('should remove the row and NOT emit any changes when deleting a new row that has not yet been saved when the "Escape" key is pressed', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const dataGrid = <any>{ instance: { addRow: ()=> {}, columnOption: () => ({ validationRules: []}), addColumn:()=> {}, 
        onKeyDown: null,
        on: (eventName, event)=> { if(eventName === 'keyDown') dataGrid.instance.onKeyDown = event }
      }}
      subject.initialize(dataGrid);
      subject.setDataSource([]);

      // Act
      subject.addRow({ id: '1', description: null});
      dataGrid.instance.onKeyDown({ event: { key: 'Escape'}});
      
      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(0);

      const emits = [];
      subject.rowDeleted$.subscribe((deleted) => emits.push(deleted));
      expect(emits.length).toEqual(0);
    });
  });

  describe('Hot Updates', ()=> {
    it('should apply the update to the local item so that the latest changes are reflected and report the update was successfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([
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

    it('should not apply any updates if the item for the specified id does not exist and report the update was not succesfull', ()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.setDataSource([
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