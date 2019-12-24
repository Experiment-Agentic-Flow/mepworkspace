import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { GridRowManagerService, NewRowConfig } from "./grid-row-manager.service";

describe('Grid Row Manager Service', () => {

  let dataGridStub;
  let newRowOptionsStub: NewRowConfig<any>
  
  beforeEach(() => {
    newRowOptionsStub = {
      newRowPosition: 'top',
      newRowData: { id: undefined },
      autoAddNewRow: false
    };
    dataGridStub = <any> { 
      dataSource: undefined, 
      instance: {
        on: (name: string, event) => {
          // Hook up the stub with service subscribed events so we can test using the real event handlers.
          if (name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
          if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
          if (name === 'rowUpdating') dataGridStub.instance.onRowUpdating = event;
          if (name === 'rowPrepared') dataGridStub.instance.onRowPrepared = event;
          if (name === 'contentReady') dataGridStub.instance.onContentReady = event;
          if (name === 'optionChanged') dataGridStub.instance.onOptionChanged = event;
          if (name === 'keyDown') dataGridStub.instance.onKeyDown = event;
          if (name === 'focusedCellChanged') dataGridStub.instance.onFocusedCellChanged = event;
        },
        getCellElement: () => {},
        editCell: () => {},
        addColumn: () => {}, 
        columnOption: () => ({ validationRules: [] }),
        focus: () => {},
        refresh: () => {},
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
  
  it('should check if the provided datagrid is not defined or has not yet been initialized and throw an error', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

    expect(() => subject.initialize(null, <any>{})).toThrow();
    expect(() => subject.initialize(<any>{ instance: null }, <any>{})).toThrow();
  });

  it('should check new row fields that will display as empty for required validators and throw an error that specifies a custom validator must be implemented for that field', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
    dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: [{ type: 'required' }] });
    const newRowOptions = new NewRowConfig();
    newRowOptions.newRowData = { id : '1', description: null }; // Specifying a null value means the field will be empty when added.
    
    expect(() => subject.initialize(dataGridStub, newRowOptions)).toThrow('Validator rules of type="required" are not supported. Please implement a custom validator rule for column description');
    expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description');
  });

  it('should check that a grid instance has been provided before allowing the datasource to be set', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    expect(() => subject.setDataSource([{}])).toThrow();
  });

  it('should set the grids datasource', () => {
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

  /**
   * The grid will occasionally not show the validation errors for a cell that has failed validation, usually it is because
   * the cell in question has left edit mode so you only see the cell highlight red but the message is not displayed. This test is for a 
   * specific workaround that has been implemented to force the cell that has failed validation to be put into edit mode. 
   */
  it('should force edit of cells that have failed validation so that error messages are always visible', () => {
    const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
    dataGridStub.instance.editCell = jasmine.createSpy('editCell');
    
    subject.initialize(dataGridStub, newRowOptionsStub);
    subject.setDataSource([]);

    // Act
    const failArgs = { key: { rowIndex: 0 }, isValid: false, brokenRules: [{ isValid: false, columnIndex: 1 }]};
    dataGridStub.instance.onRowValidating(failArgs);

    expect(subject.dataGrid.instance.editCell).toHaveBeenCalledWith(0, 1);
  });

  describe('Add New Row', () => {
    it('should add a new row using the values from the provided default row data and return the id that was generated for the item', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowData = { description: null, quantity: 0 };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      const insertedId = subject.addRow();

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({
          description: null, quantity: 0
        }
      ));
      expect(insertedId).toBeDefined();
    });

    /**
     * When adding a row that contains empty values those fields will fail validation when editing of them begins if they are also required fields.
     * This test is to ensure we are overriding the validation to avoid displaying an error message upon first edit a required cell.
     */
    it('should NOT display validation errors when editing a cell for the first time that is blank and has required validation', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredRuleFake = { type: 'custom', validationCallback: (e)=> (false) };

      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
        if(dataField === 'description' || dataField == 'quantity') {
           return { validationRules: [requiredRuleFake] };
        }
      });
      newRowOptionsStub.newRowData = { description: null, quantity: null };
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      
      const addedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });

      // Act
      // Simulate grid behavior that executes validation rule callback on edit. Our fake is setup to fail but this should be overidden and pass.
      let isValid = requiredRuleFake.validationCallback({ data: { id: addedId } }); 
      expect(isValid).toBeTruthy();
    });

    it('should display validation errors for a new row that has become valid, been emitted but then subsequently edited to be invalid.', fakeAsync(() => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      let validateCount = 0;
      const requiredValidationRuleFake = { type: 'custom', validationCallback: (e) => { 
        return ++validateCount === 1 ? true : false // first call we want to pass the second fail.
      }};
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRuleFake]}));
      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      const insertedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: insertedId } });
      requiredValidationRuleFake.validationCallback({ data: { id: insertedId} })
      let descriptionUpdate = {
        key: { id: insertedId },
        oldData: { id: insertedId, description: null },
        newData: { id: insertedId, description: 'item a' },
      }
      dataGridStub.instance.onRowUpdating(descriptionUpdate);
      
      // Act
      const isValid = requiredValidationRuleFake.validationCallback({ data: { id: insertedId} })

      // Assert
      expect(isValid).toBeFalsy();
    }));

    it('should add another new row if all required fields for the current row are valid, i.e have been filled in.', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });
      newRowOptionsStub.newRowData = { description: null, category: null }
      
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      const addedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });
      requiredRuleFake.validationCallback({ data: { id: addedId }}); // Will mark all required fields as valid.

      // Act
      subject.addRow();

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);
    });

    it('should NOT add another new row if all required fields are not valid', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      const descriptionRuleFake = { type: 'custom', validationCallback: (e) => true };
      const categoryRuleFake = { type: 'custom', validationCallback: (e) => false };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField)=> {
        if(dataField === 'description') return ({ visibleIndex: 0, validationRules: [descriptionRuleFake] });
        if(dataField === 'category') return ({ visibleIndex: 1, validationRules: [categoryRuleFake] });
      });
      newRowOptionsStub.newRowData = { description: null, category: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      const addedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });

      descriptionRuleFake.validationCallback({ data: { id: addedId }}); // fake flags field as valid.
      categoryRuleFake.validationCallback({ data: { id: addedId }}); // fake flags field as invalid.

      // Act
      subject.addRow();
      
      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
    });

    /**
     * A required field is one that you have specified with a null value in the new row data and has a custom validator defined
     * to implement the required constraint.
     */
    it('should NOT emit a newly added row until all required fields validation have passed', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      const descriptionRequiredRule = { type: 'custom', validationCallback: (e)=> (true) };
      const categoryRequiredRule = { type: 'custom', validationCallback: (e)=> (true) };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField) => {
        if(dataField === 'description') return { visibleIndex: 0, validationRules: [descriptionRequiredRule] };
        if(dataField === 'category') return { visibleIndex: 1, validationRules: [categoryRequiredRule] };
      });

      newRowOptionsStub.newRowData = { description: null, category: null };
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      const addedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });
      descriptionRequiredRule.validationCallback({ data: { id: addedId }}); // 1 of 2 fields are valid.
      
      let descriptionUpdate = {
        key: { id: addedId },
        oldData: { description: null, category: null },
        newData: { description: 'description' },
      }
      dataGridStub.instance.onRowUpdating(descriptionUpdate); // Should not emit

      categoryRequiredRule.validationCallback({ data: { id: addedId }}); // 2 of 2 fields are valid.
      const categoryUpdate = {
        key: { id: addedId },
        oldData: { description: 'description', category: null },
        newData: { category: 'category' },
      }
      dataGridStub.instance.onRowUpdating(categoryUpdate); // Should emit.

      const updates = []
      subject.rowUpdated$.subscribe((update)=> updates.push(update));
      expect(updates.length).toEqual(1);
    });
  });

  describe('Add New Row, Position', () => {

    it('should add the new row to the top of the grid when configured with the new row position of "top"', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowPosition = 'top';
      dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');

      // Act
      subject.initialize(dataGridStub, newRowOptionsStub, []);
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
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      subject.addRow();

      // Act
      subject.addRow(); // Adding a row marks all others an no longer inserted.

      // Assert
      expect(subject.dataGrid.dataSource[0].inserted).toBeFalsy();
      expect(subject.dataGrid.dataSource[1].inserted).toBeTruthy();
    });

    /**
     * When a new row is put into edit mode we don't have a specific hook for when they have finished editing. Instead we wait for 1 second
     * to elapse with no further edits to signal that the edit has finished. A user tabbing between cells should not hit the cutoff of a
     * second, a user clicking may be slower but a second should still be sufficient.
     */
    it('should keep the new row at the specified position until row editing has finished and all columns are valid when the user is sorting on a column', fakeAsync(() => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      
      const descriptionValidationRule = { type: 'custom', validationCallback: (e)=> true };
      const quantityValidationRule = { type: 'custom', validationCallback: (e)=> true };

      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField: string)=> {
        if(dataField == 'description') return { visibleIndex: 0, validationRules: [descriptionValidationRule] }
        if(dataField == 'quantity') return { visibleIndex: 1, validationRules: [quantityValidationRule] }
      });
      dataGridStub.instance.refresh = jasmine.createSpy('refresh');
      newRowOptionsStub.newRowData = { id: null, description: null, quantity: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      const addedId = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });

      const descriptionEditorArgs = {
        parentType: "dataRow",
        index: 0, // column index
        row: { rowIndex: 0, data: { id: 1 } },
        editorOptions: { onFocusIn: null, onFocusOut: null }
      }
      dataGridStub.instance.onEditorPreparing(descriptionEditorArgs);
      const fakeFocusInArgs = { element: { querySelector: () => { return { select() { } } } } };

      // Begin editing first column, wait less than 1 second, make sure the "inserted" flag is still present.
      descriptionEditorArgs.editorOptions.onFocusIn(fakeFocusInArgs);
      tick(700);
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();

      // Finish editing first column with valid data making 1 of the 2 columns valid.
      // Wait longer than 1 second, make sure "inserted" flag is still present.
      descriptionEditorArgs.editorOptions.onFocusOut();
      descriptionValidationRule.validationCallback({ data: { id: addedId }}); // 1 of 2 valid.
      tick(1001);
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeTruthy();


      // Begin editing second column
      const quantityEditorArgs = {
        parentType: "dataRow",
        index: 1, // column index
        row: { rowIndex: 0, data: { id: 2 } },
        editorOptions: { onFocusIn: null, onFocusOut: null }
      }
      dataGridStub.instance.onEditorPreparing(quantityEditorArgs);
      quantityEditorArgs.editorOptions.onFocusIn(fakeFocusInArgs);
      tick(100);
      // Finish editing with valid data making both columns valid.
      quantityValidationRule.validationCallback({ data: { id: addedId }}); // 2 of 2 valid
      quantityEditorArgs.editorOptions.onFocusOut();
      
      tick(1001); 

      // No further edits have been made within the cutoff period of 1 second.
      // All columns are valid.
      // Check "inserted" flag has been removed so record will be sorted.
      expect(subject.dataGrid.dataSource[0]['inserted']).toBeFalsy();
      expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
    }));

    it('should scroll the added item into view when the new row position is set to bottom', fakeAsync(()=> {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      dataGridStub.instance.columnOption = () => ({ visibleIndex: 0 });
      newRowOptionsStub.autoAddNewRow = true;
      newRowOptionsStub.newRowPosition = 'bottom'
      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, [{ id: '1'}]);

      // Simulate rendering of the existing row and the auto added row during initialization.
      dataGridStub.instance.onRowPrepared({ rowIndex: 0 });
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1 }); // Editing row 1 which becomes valid and will call addNewRow

      // Simulate the adding of a another new row when the previous new row has become valid.
      const addTwo = subject.addRow();
      dataGridStub.instance.onRowPrepared({ rowIndex: 3, data: { id: addTwo } });
      
      const scrollToSpy = jasmine.createSpy('scrollTo');
      const args = { component: { 
        getScrollable: () => ({ scrollTo: scrollToSpy, scrollHeight: ()=> 1}) } 
      };
      dataGridStub.instance.onContentReady(args);
      
      tick(1); // Scroll is in a timeout.
      expect(scrollToSpy).toHaveBeenCalled();

    }));
  });

  describe('Add New Row, Auto Insert', () => {
    it('should create an inital new row with default values', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowData = { description: null, quantity: 0 };
      newRowOptionsStub.autoAddNewRow = true;
     
      // Act
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Assert
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({description: null, quantity: 0}));
    });

    it('should NOT create an inital new row with auto add disabled', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowData = { description: null, quantity: 0 };
      newRowOptionsStub.autoAddNewRow = false;
     
      // Act
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toEqual(0);
    });

    it('should maintain a new row with default values when the current new row is discarded by a delete', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      newRowOptionsStub.newRowData = { id: null, description: null, quantity: 0 };
      newRowOptionsStub.autoAddNewRow = true;
     
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      subject.dataGrid.dataSource[0].description = 'new row edit';

      // Act
      subject.deleteRow(subject.dataGrid.dataSource[0].id);
      
      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toEqual(1);
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({description: null, quantity: 0}));

    });

    it('should maintain a new row with default values when the current new row is discarded by pressing escape', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      newRowOptionsStub.newRowData = { description: null };
      newRowOptionsStub.autoAddNewRow = true;
      
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      subject.dataGrid.dataSource[0].description = 'new row edit';

      // Act
      dataGridStub.instance.onKeyDown({ event: { key: 'Escape'}});
      
      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toEqual(1);
      expect(subject.dataGrid.dataSource[0]).toEqual(jasmine.objectContaining({ description: null }));
    });

    it('should automatically add another new row with default values after the current validated new row has been emitted', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (arg) => true };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ validationRules: [requiredValidationRule]}));

      newRowOptionsStub.autoAddNewRow = true;
      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);
      const addedId = subject.dataGrid.dataSource[0].id;
      dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: addedId } });
      
      requiredValidationRule.validationCallback({ data: { id: addedId }});

      // Act
      const addedRowId = subject.dataGrid.dataSource[0].id;
      const updateArgs = {
        key: { id: addedRowId },
        oldData: { id: addedRowId, description: null },
        newData: { description: 'item a'}
      }
      dataGridStub.instance.onRowUpdating(updateArgs);

      // Assert
      expect((<any[]>subject.dataGrid.dataSource).length).toEqual(2);
      expect(subject.dataGrid.dataSource[1]).toEqual(jasmine.objectContaining({description: null}));
    });

    it('should maintain focus on the new row that is being edited, becomes valid and is subsequently emitted, NOT the new row that is inserted.', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (e)=> true };
      
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRule]}));
      dataGridStub.instance.focus = jasmine.createSpy('focus'),
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),

      newRowOptionsStub.newRowPosition = 'bottom';
      newRowOptionsStub.autoAddNewRow = true;
      newRowOptionsStub.newRowData = { description: null }

      // Adds a new row. and make it valid for emitting.
      subject.initialize(dataGridStub, newRowOptionsStub, []); 
      const addedId = subject.dataGrid.dataSource[0].id;
      dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: addedId } });
      requiredValidationRule.validationCallback({ data: { id: addedId } });
      // Emit the new row
      const updateArgs = {
        key: { id: addedId },
        oldData: { id: addedId, description: null },
        newData: { description: 'description'}
      }
      dataGridStub.instance.onRowUpdating(updateArgs); // Causes another new row to be added.
      
      // Act
      const args = { component: { getScrollable: () => ({ scrollTo: ()=>{}, scrollHeight: ()=> {}}) } };
      dataGridStub.instance.onContentReady(args); // Responsible for putting into edit mode.

      // Assert
      expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
      expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
    });

    it('should disable user sorting of all columns', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ validationRules: []})
      const newRowOptions = new NewRowConfig();
      newRowOptions.autoAddNewRow = true;
      newRowOptions.newRowData = { description: null, category: null };
      
      subject.initialize(dataGridStub, newRowOptions, []);
      expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description', 'allowSorting', false);
      expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('category', 'allowSorting', false);
    });

    it('should NOT disable user sorting of all columns when the option to auto insert new rows is disabled', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((property) => {
        if(property === 'description') return { visibleIndex: 1 }
        if(property === 'category') return { visibleIndex: 2 }
      });
      const newRowOptions = new NewRowConfig();
      newRowOptions.autoAddNewRow = false;
      newRowOptions.newRowData = { description: null, category: null };
      
      subject.initialize(dataGridStub, newRowOptions, []);
      expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith(1, 'allowSorting', false);
      expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith(2, 'allowSorting', false);
    });
  });

  describe('Edit Row, Cell Edit', () => {
    it('should select all text when you start editing', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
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

    it('should always validate a required field on the edit of existing row.', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      const requiredValidationRule = { type: 'custom', validationCallback: (e)=> false };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue(({ visibleIndex: 0, validationRules: [requiredValidationRule]}));
      subject.initialize(dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);

      // Act
      const isValid = requiredValidationRule.validationCallback({ data: { id: '1'} })

      // Assert
      expect(isValid).toBeFalsy();
    });
  });

  describe('Automatic Edit Mode of First Column', ()=> {
    it('should NOT put the first cell of an existing row into edit mode when loaded', async () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
  
      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
      dataGridStub.instance.focus = jasmine.createSpy('focus'),
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      subject.initialize(dataGridStub, newRowOptionsStub, [ { id: 1, description: 'item a' }]);
  
      // Act
      dataGridStub.instance.onContentReady();
  
      // Assert
      expect(dataGridStub.instance.getCellElement).not.toHaveBeenCalled();
      expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
      expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
    });

    it('should NOT put the first cell of an existing row into edit mode when tabbed to', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      newRowOptionsStub.newRowData = { description: null };
      newRowOptionsStub.autoAddNewRow = true;
      
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      dataGridStub.instance.onFocusedCellChanged({ rowIndex: 1, columnIndex: 0 });
      
      // Assert
      expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
    });

    it('should ALWAYS put the first cell of a new row into edit mode when tabbed to', () => {
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      newRowOptionsStub.newRowData = { description: null };
      newRowOptionsStub.autoAddNewRow = true;
      
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      dataGridStub.instance.onFocusedCellChanged({ rowIndex: 0, columnIndex: 0 });
      
      // Assert
      expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0,0);
    });

    it('should put the first cell of an auto added new row into edit mode when inserted and no other rows exist', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });

      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
      dataGridStub.instance.focus = jasmine.createSpy('focus'),
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      newRowOptionsStub.autoAddNewRow = true;
      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      dataGridStub.instance.onContentReady();

      // Assert
      expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(0, 0);
      expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
      expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0, 0);
    });

    it('should ALWAYS put the first cell of a manually added row into edit mode', () => {
      // Arrange
      const subject: GridRowManagerService<any> = TestBed.get(GridRowManagerService);

      const requiredRuleFake = { type: 'custom', validationCallback: (e) => (true) };
      dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.returnValue({ visibleIndex: 0, validationRules: [requiredRuleFake] });

      dataGridStub.instance.getCellElement = jasmine.createSpy('getCellElement').and.returnValue({ mockElement: true }),
      dataGridStub.instance.focus = jasmine.createSpy('focus'),
      dataGridStub.instance.editCell= jasmine.createSpy('editCell'),
      newRowOptionsStub.newRowData = { description: null }
      subject.initialize(dataGridStub, newRowOptionsStub, []);

      // Act
      subject.addRow();
      dataGridStub.instance.onContentReady();

      // Assert
      expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(0, 0);
      expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
      expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(0, 0);
    });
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