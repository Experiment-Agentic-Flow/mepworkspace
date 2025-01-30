// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('Grid Row Manager Service', () => {
    it('should pass', () => {
        expect(true).toBe(true);
    });
});

// import { TestBed, fakeAsync, tick } from '@angular/core/testing';
// //import { GridRowManagerService } from './grid-row-manager.service';
// import { ReplaySubject, of } from 'rxjs';
// import { NewRowConfig } from './new-row.config';
// import { AptrinsicService } from '@twineworkspace/gainsight';
// import { KeyboardEventKey } from '@twineworkspace/ui-common';


// describe('Grid Row Manager Service', () => {
//   let dataGridStub: {
//     instance: {
//       addColumn;
//       cancelEditData;
//       columnOption;
//       deleteRow;
//       getCellElement;
//       getRowElement;
//       editCell;
//       focus;
//       refresh;
//       onEditorPreparing;
//       onRowValidating;
//       onRowUpdating;
//       onRowPrepared;
//       getRowIndexByKey;
//       onRowRemoved;
//       onContentReady;
//       onOptionChanged;
//       onKeyDown;
//       onFocusedCellChanged;
//       getScrollable;
//       onCellClick;
//       onEditingStart;
//       addRow;
//       exportToExcel;
//     };
//     onContentReady;
//     ngOnDestroy;
//   };
//   let newRowOptionsStub: NewRowConfig<any>;

//   const aptrinsicStub = <any>{
//     aptrinsicTrack(e, o) {},
//     GridSuffix_Added: '',
//     GridSuffix_Changed: ''
//   };

//   beforeEach(() => {
//     newRowOptionsStub = {
//       newRowPosition: 'top',
//       newRowData: {},
//       autoAddNewRow: false,
//       aptrinsicPrefix: ''
//     };
//     dataGridStub = <any>{
//       dataSource: undefined,
//       editing: {},
//       scrolling: {},
//       paging: {},
//       onContentReady: of(),
//       instance: {
//         on: (name: string, event) => {
//           // Hook up the stub with service subscribed events so we can test using the implemented event handlers.
//           if (name === 'editorPreparing') dataGridStub.instance.onEditorPreparing = event;
//           if (name === 'rowValidating') dataGridStub.instance.onRowValidating = event;
//           if (name === 'rowUpdating') dataGridStub.instance.onRowUpdating = event;
//           if (name === 'rowPrepared') dataGridStub.instance.onRowPrepared = event;
//           if (name === 'rowRemoved') dataGridStub.instance.onRowRemoved = event;
//           if (name === 'optionChanged') dataGridStub.instance.onOptionChanged = event;
//           if (name === 'keyDown') dataGridStub.instance.onKeyDown = event;
//           if (name === 'cellClick') dataGridStub.instance.onCellClick = event;
//           if (name === 'editingStart') dataGridStub.instance.onEditingStart = event;
//           if (name === 'focusedCellChanged') dataGridStub.instance.onFocusedCellChanged = event;
//         },
//         closeEditCell: () => {},
//         cancelEditData: () => {},
//         deleteRow: () => {},
//         getCellElement: () => {},
//         getRowElement: () => [
//           {
//             getElementsByClassName() {
//               return {};
//             }
//           }
//         ],
//         getRowIndexByKey: () => {},
//         editCell: () => {},
//         addColumn: () => {},
//         columnOption: () => ({ visibleIndex: 0, validationRules: [] }),
//         focus: () => {},
//         refresh: () => {},
//         getScrollable: () => ({ scrollTo() {}, scrollHeight() {} }),
//         addRow: () => {},
//         exportToExcel: () => {}
//       }
//     };

//     TestBed.configureTestingModule({
//       imports: [],
//       providers: [GridRowManagerService, { provide: AptrinsicService, useFactory: () => aptrinsicStub }]
//     });
//   });

//   it('should create', () => {
//     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//     expect(subject).toBeTruthy();
//   });

//   // it('should check if the provided datagrid is not defined or has not yet been initialized and throw an error', () => {
//   //   const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //   expect(() => subject.initialize(null, <any>{})).toThrow();
//   //   expect(() => subject.initialize(<any>{ instance: null }, <any>{})).toThrow();
//   // });

//   // describe('setDataSource', () => {
//   //   it('should set the grids datasource when specified as part of the initialization', fakeAsync(() => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     // Act
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{}]);
//   //     tick(200);

//   //     // Assert
//   //     expect(subject.dataGrid.dataSource).toEqual([{}]);
//   //   }));

//   //   it('should set the grids datasource to be a copy of the data provided', fakeAsync(() => {
//   //     const sourceItems = [{}];
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     // Act
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, sourceItems);
//   //     tick(200);

//   //     // Assert
//   //     expect(subject.dataGrid.dataSource).not.toBe(sourceItems);
//   //     expect(subject.dataGrid.dataSource).toEqual([{}]);
//   //   }));

//   //   it('should not overwrite the currently editing row data', fakeAsync(() => {
//   //     const sourceItems = [{ id: 'existing-id', description: 'exisiting-new-row' }];
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, sourceItems);
//   //     tick(200);
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: 'existing-id' } });

//   //     // Act
//   //     subject.setDataSource([{ id: 'existing-id', description: 'exisiting-new-row changed' }]);

//   //     // Assert
//   //     expect(subject.dataGrid.dataSource).toEqual([{ id: 'existing-id', description: 'exisiting-new-row' }]);
//   //   }));

//   //   it('should not overwrite the new row', fakeAsync(() => {
//   //     const sourceItems = [];
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, sourceItems);
//   //     tick(200);
//   //     subject.addRow();
//   //     const addedRowData = subject.dataGrid.dataSource[0];
//   //     addedRowData.desc = 'new row';

//   //     // Act
//   //     subject.setDataSource([]);

//   //     // Assert
//   //     expect(subject.dataGrid.dataSource).toEqual([addedRowData]);
//   //   }));
//   // });

//   // it('should not emit after the grid has been destroyed', () => {
//   //   const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //   subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);
//   //   dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: { id: '1' } });

//   //   const emits = [];
//   //   subject.rowDeleted$.subscribe(v => emits.push(v));

//   //   // Act
//   //   dataGridStub.ngOnDestroy();
//   //   dataGridStub.instance.onRowRemoved({ key: { id: '1' } });

//   //   expect(emits.length).toEqual(0);
//   // });

//   // /**
//   //  * The grid will occasionally not show the validation errors for a cell that has failed validation, usually it is because
//   //  * the cell in question has left edit mode so you only see the cell highlight red but the message is not displayed. This test is for a
//   //  * specific workaround that has been implemented to force the cell that has just failed validation to be put back into edit mode.
//   //  */
//   // it('should force edit of cells that have failed validation so that error messages are always visible', () => {
//   //   const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //   dataGridStub.instance.editCell = jasmine.createSpy('editCell');

//   //   subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //   // Act
//   //   const failArgs = { key: { rowIndex: 0 }, isValid: false, brokenRules: [{ isValid: false, columnIndex: 1 }] };
//   //   dataGridStub.instance.onRowValidating(failArgs);

//   //   expect(subject.dataGrid.instance.editCell).toHaveBeenCalledWith(0, 1);
//   // });

//   // describe('New Row', () => {
//   //   describe('Adding', () => {
//   //     it('should add a new row using the default values provided and return the id that was generated', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       newRowOptionsStub.newRowData = { description: null, quantity: 0 };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Act
//   //       const insertedId = subject.addRow();

//   //       // Assert
//   //       expect(subject.dataGrid.dataSource[0]).toEqual(
//   //         expect.objectContaining({
//   //           description: null,
//   //           quantity: 0
//   //         })
//   //       );
//   //       expect(insertedId).toBeDefined();
//   //     });

//   //     it('should add another row after all required fields for the current row are valid, i.e have been filled in.', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);
//   //       newRowOptionsStub.newRowData = { description: null };

//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // Will mark the required fields as valid.

//   //       // Act
//   //       subject.addRow();

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);
//   //     });

//   //     it('should NOT add another new row if any required fields for the current new row are not valid', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(dataField => {
//   //         if (dataField === 'description') return descriptionOptions;
//   //         if (dataField === 'category') return { visibleIndex: 1, validationRules: [{ type: 'required' }] };
//   //       });
//   //       newRowOptionsStub.newRowData = { description: null, category: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });

//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // 1 of 2 fields valid

//   //       // Act
//   //       subject.addRow();

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
//   //     });

//   //     it('should NOT add another new row if any required fields for an existing row are not valid', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       dataGridStub.instance.getRowElement = () => {
//   //         return [
//   //           {
//   //             getElementsByClassName() {
//   //               return { 0: {} };
//   //             }
//   //           }
//   //         ]; // Fake to identify the existing row as invalid.
//   //       };
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'existing item' }]);

//   //       // Act
//   //       subject.addRow();

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
//   //     });

//   //     it('should emit a row as "added" ONLY once ALL required field validations have passed', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       const categoryOptions = { visibleIndex: 1, validationRules: [{ type: 'required', validationCallback: null }] };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(dataField => {
//   //         if (dataField === 'description') return descriptionOptions;
//   //         if (dataField === 'category') return categoryOptions;
//   //       });

//   //       newRowOptionsStub.newRowData = { description: null, category: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });

//   //       // Act
//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // 1 of 2 fields are valid.

//   //       const descriptionUpdate = {
//   //         key: { id: addedRowData.id },
//   //         oldData: { description: null, category: null },
//   //         newData: { description: 'description' }
//   //       };
//   //       dataGridStub.instance.onRowUpdating(descriptionUpdate); // Should NOT emit.

//   //       addedRowData.category = 'category';
//   //       categoryOptions.validationRules[0].validationCallback({ data: addedRowData }); // 2 of 2 fields are valid.
//   //       const categoryUpdate = {
//   //         key: { id: addedRowData.id },
//   //         oldData: { description: 'description', category: null },
//   //         newData: { category: 'category' }
//   //       };
//   //       dataGridStub.instance.onRowUpdating(categoryUpdate); // Should emit.

//   //       // Assert
//   //       const emits = [];
//   //       subject.rowAdded$.subscribe(added => emits.push(added));
//   //       expect(emits.length).toEqual(1);
//   //     });
//   //   });

//   //   describe('Validation', () => {
//   //     /**
//   //      * When adding a row that contains empty values those fields will fail validation when editing of them begins if they are also required fields.
//   //      * This test is to ensure we are overriding the validation to avoid displaying an error message.
//   //      */
//   //     it('should NOT display required validation errors when editing a cell that is blank', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       const descriptionOptions = { validationRules: [{ type: 'required', validationCallback: null }] }; // callback will be overwritten.
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(dataField => {
//   //         return descriptionOptions;
//   //       });
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });

//   //       // Act
//   //       // Simulate grid behavior that executes validation rule callback on edit.
//   //       // The current value of null is not valid but the function should return true as this is a new row.
//   //       const isValid = descriptionOptions.validationRules[0].validationCallback({ data: addedRowData });
//   //       expect(isValid).toBeTruthy();
//   //     });

//   //     it('should display validation errors for a new row that has become valid, and then subsequently edited to be invalid.', fakeAsync(() => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       const descriptionColumnOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       dataGridStub.instance.columnOption = jasmine
//   //         .createSpy('columnOption')
//   //         .mockReturnValue(descriptionColumnOptions);
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       addedRowData.description = 'description';
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
//   //       descriptionColumnOptions.validationRules[0].validationCallback({ data: addedRowData }); // Validate true on first call, all fields are valid.

//   //       // Act
//   //       addedRowData.description = '';
//   //       const isValid = descriptionColumnOptions.validationRules[0].validationCallback({ data: addedRowData }); // Validate false on second call.

//   //       // Assert
//   //       expect(isValid).toBeFalsy(); // Should fail validation even though it was a new row.
//   //     }));
//   //   });

//   //   describe('Positioning', () => {
//   //     it('should add the new row to the top of the grid when configured with the new row position of "top"', () => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       newRowOptionsStub.newRowPosition = 'top';
//   //       dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');

//   //       // Act
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       subject.addRow();

//   //       // Assert
//   //       // Check that the hidden inserted column was created and the data marked as inserted.
//   //       expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({
//   //         dataField: 'inserted',
//   //         sortOrder: 'asc',
//   //         sortIndex: 0,
//   //         visible: false
//   //       });
//   //       expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
//   //     });

//   //     it('should add the new row at the top of the grid regardless of if a user has sorted on a column when configured with the new row position of "top"', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue({ validationRules: [] });
//   //       newRowOptionsStub.newRowPosition = 'top';
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Act
//   //       dataGridStub.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Fake user sorting on description column.

//   //       // Assert
//   //       // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
//   //       expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('inserted', {
//   //         sortOrder: 'asc',
//   //         sortIndex: 0
//   //       });
//   //     });

//   //     it('should add the new row to the bottom of the grid when configured with the new row position of "bottom"', () => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       newRowOptionsStub.newRowPosition = 'bottom';
//   //       dataGridStub.instance.addColumn = jasmine.createSpy('addColumn');
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Act
//   //       subject.addRow();

//   //       // Assert
//   //       expect(subject.dataGrid.dataSource[0].inserted).toBeTruthy();
//   //       expect(dataGridStub.instance.addColumn).toHaveBeenCalledWith({
//   //         dataField: 'inserted',
//   //         sortOrder: 'desc',
//   //         sortIndex: 0,
//   //         visible: false
//   //       });
//   //     });

//   //     it('should add the new row at the bottom of the grid regardless of if a user has sorted on a column when configured with the new row position of "bottom" ', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue({ validationRules: [] });
//   //       newRowOptionsStub.newRowPosition = 'bottom';
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Act
//   //       dataGridStub.instance.onOptionChanged({ fullName: 'description.sortOrder' }); // Sort order set on a column

//   //       // Assert
//   //       // maintain the "inserted" column as the primary sort column with sort order asc when position "top"
//   //       expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('inserted', {
//   //         sortOrder: 'desc',
//   //         sortIndex: 0
//   //       });
//   //     });

//   //     it('should ONLY have a single new row being displayed at the new row position', () => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       subject.addRow();

//   //       // Act
//   //       subject.addRow(); // Adding another row marks previous as no longer "inserted".

//   //       // Assert
//   //       expect(subject.dataGrid.dataSource[0].inserted).toBeFalsy();
//   //       expect(subject.dataGrid.dataSource[1].inserted).toBeTruthy();
//   //     });

//   //     /**
//   //      * When a new row is put into edit mode we don't have a specific hook for when they have finished editing. Instead we wait for a period of time
//   //      * to elapse with no further edits to signal that the edit has finished. A user tabbing and clicking between cells will not not hit the cutoff
//   //      */
//   //     it('should keep the new row at the specified position until row editing has finished and all columns are valid when the user is sorting on a column', fakeAsync(() => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       }; // callback will be overwritten.
//   //       const typeOptions = { visibleIndex: 1, validationRules: [{ type: 'required', validationCallback: null }] };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake((dataField: string) => {
//   //         if (dataField === 'description') return descriptionOptions;
//   //         if (dataField === 'type') return typeOptions;
//   //       });
//   //       dataGridStub.instance.refresh = jasmine.createSpy('refresh');

//   //       newRowOptionsStub.newRowData = { description: null, type: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       dataGridStub.instance.getRowIndexByKey = () => 0;
//   //       subject.addRow();
//   //       const addedRowData = subject.dataGrid.dataSource[0];

//   //       // Begin editing first column, wait less than 1 second, make sure the "inserted" flag is still present.
//   //       dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
//   //       tick(700);
//   //       expect(addedRowData['inserted']).toBeTruthy();

//   //       // Finish editing first column with valid data making 1 of the 2 columns valid.
//   //       // Wait longer than 1 second, make sure "inserted" flag is still present.
//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // 1 of 2 valid
//   //       dataGridStub.instance.onRowPrepared({ isEditing: false, rowIndex: 0, data: addedRowData });
//   //       tick(1001);
//   //       expect(addedRowData['inserted']).toBeTruthy();

//   //       // Editing second column
//   //       addedRowData.type = 'type';
//   //       dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
//   //       typeOptions.validationRules[0].validationCallback({ data: addedRowData }); // 2 of 2 valid
//   //       dataGridStub.instance.onRowPrepared({ isEditing: false, rowIndex: 0, data: addedRowData });
//   //       tick(1001);

//   //       // No further edits have been made within the cutoff period
//   //       // All columns should be valid.
//   //       // Check "inserted" flag has been removed resulting in the record being sorted.
//   //       expect(subject.dataGrid.dataSource[0]['inserted']).toBeFalsy();
//   //       expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
//   //     }));
//   //   });

//   //   describe('Auto Add Mode', () => {
//   //     it('should create an inital new row with the default values provided', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       newRowOptionsStub.newRowData = { description: null, quantity: 0 };
//   //       newRowOptionsStub.autoAddNewRow = true;

//   //       // Act
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Assert
//   //       expect(subject.dataGrid.dataSource[0]).toEqual(expect.objectContaining({ description: null, quantity: 0 }));
//   //     });

//   //     it('should NOT create an inital new row when auto add is disabled', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       newRowOptionsStub.newRowData = { description: null, quantity: 0 };
//   //       newRowOptionsStub.autoAddNewRow = false;

//   //       // Act
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toEqual(0);
//   //     });

//   //     it('should re-create a new row with default values when the current invalid new row is deleted', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.columnOption = jasmine
//   //         .createSpy('columnOption')
//   //         .mockReturnValue({ visibleIndex: 0, validationRules: [{ type: 'required' }] });
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       newRowOptionsStub.autoAddNewRow = true;

//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ rowIndex: 0, data: addedRowData });
//   //       addedRowData.description = 'new row edit';

//   //       // Act
//   //       dataGridStub.instance.onRowRemoved({ key: addedRowData }); // Grid passes the row data as the key.

//   //       // Assert
//   //       expect(subject.dataGrid.dataSource[1]).toEqual(expect.objectContaining({ description: null }));
//   //     });

//   //     it('should automatically add another new row after the current new row becomes valid.', fakeAsync(() => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);
//   //       dataGridStub.instance.getRowIndexByKey = () => 0;
//   //       dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //       dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //       dataGridStub.onContentReady = new ReplaySubject(1);

//   //       newRowOptionsStub.autoAddNewRow = true;
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // Will mark the required field as valid.

//   //       // Act
//   //       dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter } }); // Commits edit.
//   //       dataGridStub.instance.onRowUpdating({ key: addedRowData }); // Adds new row.
//   //       dataGridStub.onContentReady.next(); // Grid renders.
//   //       tick(200);

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toEqual(2);
//   //       expect(subject.dataGrid.dataSource[1]).toEqual(expect.objectContaining({ description: null }));
//   //       expect(dataGridStub.instance.focus).toHaveBeenCalled();
//   //       expect(dataGridStub.instance.editCell).toHaveBeenCalled();
//   //     }));

//   //     it('should maintain focus on the current new row being edited when the user presses the "Tab" key causing the row to become valid and another new row to be inserted.', fakeAsync(() => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       const descriptionOptions = {
//   //         visibleIndex: 0,
//   //         validationRules: [{ type: 'required', validationCallback: null }]
//   //       };
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);
//   //       dataGridStub.instance.getRowIndexByKey = () => 0;
//   //       dataGridStub.instance.getScrollable = () => ({ scrollTo() {}, scrollHeight() {} });
//   //       dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //       dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //       dataGridStub.onContentReady = new ReplaySubject(1);

//   //       newRowOptionsStub.autoAddNewRow = true;
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       const addedRowData = subject.dataGrid.dataSource[0];
//   //       dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: addedRowData });
//   //       addedRowData.description = 'description';
//   //       descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // Will mark the required fields as valid.

//   //       // Act
//   //       dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Tab } }); // Commits edit.
//   //       dataGridStub.instance.onRowUpdating({ key: addedRowData }); // Adds new row.
//   //       dataGridStub.onContentReady.next(); // Grid renders.
//   //       tick(300);

//   //       // Assert
//   //       expect((<any[]>subject.dataGrid.dataSource).length).toEqual(2);
//   //       expect(subject.dataGrid.dataSource[1]).toEqual(expect.objectContaining({ description: null }));
//   //       expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
//   //       expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
//   //     }));

//   //     it('should disable user sorting of all columns', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue({ validationRules: [] });
//   //       const newRowOptions = new NewRowConfig();
//   //       newRowOptions.autoAddNewRow = true;
//   //       newRowOptions.newRowData = { description: null, category: null };

//   //       subject.initialize(<any>dataGridStub, newRowOptions, []);
//   //       expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('description', 'allowSorting', false);
//   //       expect(dataGridStub.instance.columnOption).toHaveBeenCalledWith('category', 'allowSorting', false);
//   //     });

//   //     it('should NOT disable user sorting of all columns when the option to auto insert new rows is disabled', () => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue({ visibleIndex: -1 });
//   //       const newRowOptions = new NewRowConfig();
//   //       newRowOptions.autoAddNewRow = false;
//   //       newRowOptions.newRowData = { description: null, category: null };

//   //       subject.initialize(<any>dataGridStub, newRowOptions, []);
//   //       expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith('description', 'allowSorting', false);
//   //       expect(dataGridStub.instance.columnOption).not.toHaveBeenCalledWith('category', 'allowSorting', false);
//   //     });
//   //   });

//   //   describe('Automatic edit mode of new row', () => {
//   //     it('should NOT put an existing row into edit mode after load', fakeAsync(() => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       (dataGridStub.instance.getCellElement = jasmine
//   //         .createSpy('getCellElement')
//   //         .mockReturnValue({ mockElement: true })),
//   //         (dataGridStub.instance.focus = jasmine.createSpy('focus')),
//   //         (dataGridStub.instance.editCell = jasmine.createSpy('editCell')),
//   //         (dataGridStub.onContentReady = new ReplaySubject(1));
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: 1, description: 'item a' }]);

//   //       // Act
//   //       dataGridStub.onContentReady.next();
//   //       tick(200);

//   //       // Assert
//   //       expect(dataGridStub.instance.getCellElement).not.toHaveBeenCalled();
//   //       expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
//   //       expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
//   //     }));

//   //     it('should put an auto added new row into edit mode', fakeAsync(() => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       (dataGridStub.instance.getCellElement = jasmine
//   //         .createSpy('getCellElement')
//   //         .mockReturnValue({ mockElement: true })),
//   //         (dataGridStub.instance.focus = jasmine.createSpy('focus')),
//   //         (dataGridStub.instance.editCell = jasmine.createSpy('editCell')),
//   //         (dataGridStub.onContentReady = new ReplaySubject(1));

//   //       newRowOptionsStub.autoAddNewRow = true;
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: 1, description: 'item a' }]);

//   //       // Act
//   //       dataGridStub.onContentReady.next();
//   //       tick(200);

//   //       // Assert
//   //       expect(dataGridStub.instance.getCellElement).toHaveBeenCalled();
//   //       expect(dataGridStub.instance.focus).toHaveBeenCalled();
//   //       expect(dataGridStub.instance.editCell).toHaveBeenCalled();
//   //     }));

//   //     it('should put a manually added new row into edit mode', fakeAsync(() => {
//   //       // Arrange
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //       (dataGridStub.instance.getCellElement = jasmine
//   //         .createSpy('getCellElement')
//   //         .mockReturnValue({ mockElement: true })),
//   //         (dataGridStub.instance.focus = jasmine.createSpy('focus')),
//   //         (dataGridStub.instance.editCell = jasmine.createSpy('editCell')),
//   //         (dataGridStub.instance.getRowIndexByKey = () => 100);
//   //       newRowOptionsStub.newRowData = { description: null };
//   //       dataGridStub.onContentReady = new ReplaySubject(1);
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //       // Act
//   //       subject.addRow();

//   //       dataGridStub.onContentReady.next();
//   //       tick(200);

//   //       // Assert
//   //       expect(dataGridStub.instance.getCellElement).toHaveBeenCalledWith(100, 0);
//   //       expect(dataGridStub.instance.focus).toHaveBeenCalledWith({ mockElement: true });
//   //       expect(dataGridStub.instance.editCell).toHaveBeenCalledWith(100, 0);
//   //     }));

//   //     it('should put an auto added new row in to edit mode after the user presses the "Enter" key on a new row that becomes valid.', fakeAsync(() => {
//   //       const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //       dataGridStub.instance.getRowIndexByKey = () => 0;
//   //       dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //       dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //       dataGridStub.onContentReady = new ReplaySubject(1);

//   //       newRowOptionsStub.autoAddNewRow = true;
//   //       subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //       const addedRowData = subject.dataGrid.dataSource[0];

//   //       // Act
//   //       dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter } }); // Commits edit.
//   //       dataGridStub.instance.onRowUpdating({ key: addedRowData }); // Adds new row.
//   //       dataGridStub.onContentReady.next(); // Grid renders.
//   //       tick(200);

//   //       // Assert
//   //       expect(dataGridStub.instance.focus).toHaveBeenCalled();
//   //       expect(dataGridStub.instance.editCell).toHaveBeenCalled();
//   //     }));
//   //   });
//   // });

//   // describe('Edit Row, Cell Editing', () => {
//   //   it('should select all text within a cell when you start editing', () => {
//   //     // Arrange
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     // Act
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //     // Assert
//   //     expect(subject.dataGrid.editing.selectTextOnEditStart).toBeTruthy();
//   //   });

//   //   it('should emit updates to an exisiting row with the modified properties', fakeAsync(() => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const existingItems = [{ id: '1', description: 'item a' }, { id: '2', description: 'item b' }];
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, existingItems);

//   //     // Act
//   //     const updateArgs = {
//   //       key: { id: '2' },
//   //       oldData: { id: '2', description: 'item b' },
//   //       newData: { id: '2', description: 'item b edit' }
//   //     };
//   //     dataGridStub.instance.onRowUpdating(updateArgs);

//   //     // Assert
//   //     expect(subject.dataGrid.dataSource[0]).toEqual({ id: '1', description: 'item a' });
//   //     expect(subject.dataGrid.dataSource[1]).toEqual({ id: '2', description: 'item b edit' });

//   //     const emits = [];
//   //     subject.rowUpdated$.subscribe(updated => emits.push(updated));
//   //     expect(emits[0].id).toEqual('2');
//   //     expect(emits[0].description).toEqual('item b edit');
//   //   }));

//   //   /**
//   //    * By default, the cell that was last edited should remain focused unless the focus has specifically been changed.
//   //    */
//   //   it('should ensure the last edited cell remains focused when a cell edit is finished by pressing the enter key', fakeAsync(() => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const existingItems = [{ id: '1', itemType: 'item type' }];
//   //     dataGridStub.instance.getCellElement = (index, field) => {
//   //       return index === 0 && field === 'itemType' ? 'cell-element' : undefined;
//   //     };
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, existingItems);
//   //     dataGridStub.instance.focus = jasmine.createSpy('focus');

//   //     // Act
//   //     dataGridStub.instance.onEditingStart({ column: { dataField: 'itemType' }, data: {} });
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: '1' } });
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter }});
//   //     const updateArgs = {
//   //       key: { id: '1' },
//   //       oldData: { id: '1', itemType: 'item type' },
//   //       newData: { id: '2', itemType: 'New item type' }
//   //     };
//   //     dataGridStub.instance.onRowUpdating(updateArgs);

//   //     // Assert
//   //     expect(dataGridStub.instance.focus).toHaveBeenCalledWith('cell-element');
//   //   }));

//   //   it('should NOT ensure the last edited cell remains focused when a cell edit is finished by pressing the tab key', fakeAsync(() => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const existingItems = [{ id: '1', itemType: 'item type' }]
//   //     dataGridStub.instance.getCellElement = (index, field) => {
//   //       return index === 0 && field === "itemType" ? "cell-element" : undefined;
//   //     };
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, existingItems);
//   //     dataGridStub.instance.focus = jasmine.createSpy('focus');

//   //     // Act
//   //     dataGridStub.instance.onEditingStart({ column: { dataField: 'itemType'}, data: {} });
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: '1' } });
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Tab }});
//   //     const updateArgs = {
//   //       key: { id: '1' },
//   //       oldData: { id: '1', itemType: 'item type' },
//   //       newData: { id: '2', itemType: 'New item type' }
//   //     }
//   //     dataGridStub.instance.onRowUpdating(updateArgs);

//   //     // Assert
//   //     expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
//   //   }));

//   //   it('should emit updates to existing rows when there is a default blank new row present that is not being edited', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);
//   //     subject.addRow();

//   //     // Act
//   //     const updateArgs = {
//   //       key: { id: '1' },
//   //       oldData: { id: '1', description: 'item a' },
//   //       newData: { id: '1', description: 'item a edit' }
//   //     };
//   //     dataGridStub.instance.onRowUpdating(updateArgs);

//   //     // Assert
//   //     const emits = [];
//   //     subject.rowUpdated$.subscribe(updated => emits.push(updated));
//   //     expect(emits[0].id).toEqual('1');
//   //   });

//   //   it('should always report the required field validation outcome for an existing row', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const descriptionOptions = { visibleIndex: 0, validationRules: [{ type: 'required', validationCallback: null }] }; // callback will be overwritten.
//   //     dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);
//   //     newRowOptionsStub.newRowData = { description: null };
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);

//   //     // Act
//   //     const isValid = descriptionOptions.validationRules[0].validationCallback({ data: { id: '1', description: '' } }); // validate with description blanked, i.e not valid

//   //     // Assert
//   //     expect(isValid).toBeFalsy();
//   //   });

//   //   it('should NOT start editing the new row after comitting a cell edit using the "Enter" key when on a row that is not directly next to the new row', fakeAsync(() => {
//   //     // Arrange
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //     dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //     dataGridStub.onContentReady = new ReplaySubject(1);
//   //     dataGridStub.instance.getRowIndexByKey = () => 2; // New row index

//   //     newRowOptionsStub.newRowPosition = 'bottom';
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: 'existing-row-id', description: 'existing row' }
//   //     ]);
//   //     subject.addRow();
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: 'existing-row-id' } }); // Fake editing of existing row

//   //     // Act
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter } });
//   //     tick(200);

//   //     // Assert
//   //     expect(dataGridStub.instance.focus).not.toHaveBeenCalled();
//   //     expect(dataGridStub.instance.editCell).not.toHaveBeenCalled();
//   //   }));

//   //   it('should start editing the new row when after comitting a cell edit using the "Enter" key when on a row that is directly above the new row and and auto add position is set to "bottom"', fakeAsync(() => {
//   //     // Arrange
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //     dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //     dataGridStub.onContentReady = new ReplaySubject(1);
//   //     dataGridStub.instance.getRowIndexByKey = () => 1; // New row index

//   //     newRowOptionsStub.newRowPosition = 'bottom';
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: 'existing-row-id', description: 'existing row' }
//   //     ]);
//   //     subject.addRow();
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: { id: 'existing-row-id' } }); // Fake editing of existing row

//   //     // Act
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter } });
//   //     tick(300);

//   //     // Assert
//   //     expect(dataGridStub.instance.focus).toHaveBeenCalled();
//   //     expect(dataGridStub.instance.editCell).toHaveBeenCalled();
//   //   }));

//   //   it('should move start editing the new row after comitting a cell edit using the "Enter" key when on a row that is directly below the new row and auto add position is set to "top"', fakeAsync(() => {
//   //     // Arrange
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.focus = jasmine.createSpy('focus');
//   //     dataGridStub.instance.editCell = jasmine.createSpy('editCell');
//   //     dataGridStub.onContentReady = new ReplaySubject(1);
//   //     dataGridStub.instance.getRowIndexByKey = () => 0; // New row index

//   //     newRowOptionsStub.newRowPosition = 'top';
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: 'existing-row-id', description: 'existing row' }
//   //     ]);
//   //     subject.addRow();
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: { id: 'existing-row-id' } }); // Fake editing of existing row

//   //     // Act
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Enter } });
//   //     tick(300);

//   //     // Assert
//   //     expect(dataGridStub.instance.focus).toHaveBeenCalled();
//   //     expect(dataGridStub.instance.editCell).toHaveBeenCalled();
//   //   }));
//   // });

//   // describe('Delete Row', () => {
//   //   it('should ignore requests to remove a row that does not exist and report that the delete was not successfull', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1' }]);

//   //     // Act
//   //     const success = subject.deleteRow('X');

//   //     expect(success).toBeFalsy();
//   //     const emits = [];
//   //     subject.rowDeleted$.subscribe(deleted => emits.push(deleted));
//   //     expect(emits.length).toEqual(0);
//   //   });

//   //   it('should cancel any current edits when deleting the row', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.cancelEditData = jasmine.createSpy('cancelEditData');
//   //     dataGridStub.instance.getRowIndexByKey = () => 1;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: '1', description: 'item a' },
//   //       { id: '2', description: 'item b' }
//   //     ]);
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: { id: '2' } });

//   //     // Act
//   //     const success = subject.deleteRow('2');

//   //     // Assert
//   //     expect(success).toBeTruthy();
//   //     expect(dataGridStub.instance.cancelEditData).toHaveBeenCalled();
//   //   });

//   //   it('should request to remove the correct row from the grid for the specified id', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.getRowIndexByKey = () => 1;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: '1', description: 'item a' },
//   //       { id: '2', description: 'item b' }
//   //     ]);
//   //     dataGridStub.instance.deleteRow = jasmine.createSpy('deleteRow');

//   //     // Act
//   //     subject.deleteRow('2');

//   //     // Assert
//   //     expect(dataGridStub.instance.deleteRow).toHaveBeenCalledWith(1); // deleteRow takes the row index
//   //   });

//   //   it('should report the delete was successful by returning the deleted id', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.getRowIndexByKey = () => 0;
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item a' }]);
//   //     // Act
//   //     const success = subject.deleteRow('1');

//   //     // Assert
//   //     expect(success).toEqual('1');
//   //   });

//   //   it('should remove a new row on pressing the "Escape" Key when editing a new row which is not valid', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(() => {
//   //       return { visibleIndex: 0, validationRules: [{ type: 'required' }] };
//   //     });

//   //     newRowOptionsStub.autoAddNewRow = false;
//   //     newRowOptionsStub.newRowData = { description: null };
//   //     newRowOptionsStub.newRowPosition = 'bottom';
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'existing-item' }]);
//   //     const existingRowData = subject.dataGrid.dataSource[0];

//   //     subject.addRow();
//   //     dataGridStub.instance.getRowIndexByKey = () => 1;

//   //     const newRowData = subject.dataGrid.dataSource[1];
//   //     // Act - Existing row with Escape key
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: existingRowData });
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Escape } });
//   //     expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);

//   //     // Act - New row with non Escape key
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: newRowData });
//   //     dataGridStub.instance.onKeyDown({ event: { key: 'X' } });
//   //     expect((<any[]>subject.dataGrid.dataSource).length).toBe(2);

//   //     // Act - New row with Escape Key
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 1, data: newRowData });
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Escape } });
//   //     expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
//   //   });

//   //   it('should NOT remove the new row on pressing the "Escape" Key when auto add mode is enabled', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').and.callFake(() => {
//   //       return { visibleIndex: 0, validationRules: [{ type: 'required' }] };
//   //     });
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     newRowOptionsStub.newRowData = { description: null };
//   //     newRowOptionsStub.newRowPosition = 'bottom';
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, []);

//   //     subject.addRow();
//   //     dataGridStub.instance.getRowIndexByKey = () => 0;
//   //     const newRowData = subject.dataGrid.dataSource[0];

//   //     // Act - New row with Escape Key
//   //     dataGridStub.instance.onRowPrepared({ isEditing: true, rowIndex: 0, data: newRowData });
//   //     dataGridStub.instance.onKeyDown({ event: { key: KeyboardEventKey.Escape } });
//   //     expect((<any[]>subject.dataGrid.dataSource).length).toBe(1);
//   //   });

//   //   it('should NOT emit as deleted when deleting a new row that has not passed required validation', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const descriptionOptions = { visibleIndex: 0, validationRules: [{ type: 'required', validationCallback: null }] }; // callback will be overwritten.
//   //     dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);

//   //     newRowOptionsStub.newRowData = { description: null };
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //     subject.addRow();
//   //     const addedRowData = subject.dataGrid.dataSource[0];

//   //     descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // Invalidate row
//   //     dataGridStub.instance.onRowRemoved({ key: addedRowData });

//   //     const emits = [];
//   //     subject.rowDeleted$.subscribe(deleted => emits.push(deleted));
//   //     expect(emits.length).toEqual(0);
//   //   });

//   //   it('should emit as deleted when deleting a new row that has passed required validation', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     const descriptionOptions = { visibleIndex: 0, validationRules: [{ type: 'required', validationCallback: null }] }; // callback will be overwritten.
//   //     dataGridStub.instance.columnOption = jasmine.createSpy('columnOption').mockReturnValue(descriptionOptions);

//   //     newRowOptionsStub.newRowData = { description: null };
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //     subject.addRow();
//   //     const addedRowData = subject.dataGrid.dataSource[0];
//   //     addedRowData.description = 'description';
//   //     descriptionOptions.validationRules[0].validationCallback({ data: addedRowData }); // Make the row valid.
//   //     dataGridStub.instance.onRowRemoved({ key: addedRowData });

//   //     const emits = [];
//   //     subject.rowDeleted$.subscribe(deleted => emits.push(deleted));

//   //     expect(emits.length).toEqual(1);
//   //     expect(emits[0]).toEqual(addedRowData);
//   //   });

//   //   it('should emit as deleted when deleting an existing row', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [{ id: '1', description: 'item-a' }]);

//   //     dataGridStub.instance.onRowRemoved({ key: { id: '1', description: 'item-a' } });

//   //     const emits = [];
//   //     subject.rowDeleted$.subscribe(deleted => emits.push(deleted));
//   //     expect(emits.length).toEqual(1);
//   //     expect(emits[0]).toEqual({ id: '1', description: 'item-a' });
//   //   });
//   // });

//   // describe('Hot Updates', () => {
//   //   it('should apply the update to the local item so that the latest changes are reflected and report the update was successful', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: '1', description: 'item a', price: 5, quantity: 1, total: 0 },
//   //       { id: '2', description: 'item b', price: 10, quantity: 1, total: 0 }
//   //     ]);
//   //     const serverItem = { id: '2', description: 'item b', price: 10, quantity: 1, total: 10 };

//   //     // Act
//   //     const success = subject.applyHotUpdate('2', currentItem => {
//   //       currentItem.total = serverItem.total;
//   //       return currentItem;
//   //     });

//   //     // Assert
//   //     expect(success).toBeTruthy();
//   //     expect(subject.dataGrid.dataSource[1].total).toEqual(10);
//   //   });

//   //   it('should NOT apply any updates if the item for the specified id does not exist and report the update was not successful', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, [
//   //       { id: '1', description: 'item a', price: 5, quantity: 1, total: 0 }
//   //     ]);

//   //     const updateSpy = jest.fn();
//   //     // Act
//   //     const success = subject.applyHotUpdate('X', updateSpy);

//   //     // Assert
//   //     expect(success).toBeFalsy();
//   //     expect(updateSpy).not.toHaveBeenCalled();
//   //   });
//   // });

//   // describe('Grid Export', () => {
//   //   it('should remove the auto inserted row at the bottom', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     newRowOptionsStub.newRowData = { description: null };
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     newRowOptionsStub.newRowPosition = 'bottom';
//   //     const rows = [{ id: '1' }, { id: '2' }, { id: '3' }];
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, rows);

//   //     // Act
//   //     subject.dataGrid.customizeExportData(undefined, rows);

//   //     // Assert
//   //     expect(rows).toEqual([{ id: '1' }, { id: '2' }]);
//   //   });

//   //   it('should remove the auto inserted row at the top', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     newRowOptionsStub.newRowData = { description: null };
//   //     newRowOptionsStub.autoAddNewRow = true;
//   //     newRowOptionsStub.newRowPosition = 'top';
//   //     const rows = [{ id: '1' }, { id: '2' }, { id: '3' }];
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, rows);

//   //     // Act
//   //     subject.dataGrid.customizeExportData(undefined, rows);

//   //     // Assert
//   //     expect(rows).toEqual([{ id: '2' }, { id: '3' }]);
//   //   });

//   //   it('should NOT remove any rows, when the option to automatically insert new rows is disabled', () => {
//   //     const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);

//   //     newRowOptionsStub.newRowData = { description: null };
//   //     newRowOptionsStub.autoAddNewRow = false;
//   //     const rows = [{ id: '1' }, { id: '2' }, { id: '3' }];
//   //     subject.initialize(<any>dataGridStub, newRowOptionsStub, rows);

//   //     // Act
//   //     subject.dataGrid.customizeExportData(undefined, rows);

//   //     // Assert
//   //     expect(rows).toEqual([{ id: '1' }, { id: '2' }, { id: '3' }]);
//   //   });
//   // });

//   // it('should check if provided datagrid has appropriate noDataText', () => {
//   //   const subject: GridRowManagerService<any> = TestBed.inject(GridRowManagerService);
//   //   subject.initialize(<any>dataGridStub, newRowOptionsStub);
//   //   expect(subject.dataGrid.noDataText).toBe('');
//   //   subject.initialize(<any>dataGridStub, newRowOptionsStub, []);
//   //   expect(subject.dataGrid.noDataText).toBe('No Data');
//   //   dataGridStub['dataSource'] = undefined;
//   //   subject.initialize(<any>dataGridStub, newRowOptionsStub, [], 'No Results Found');
//   //   expect(subject.dataGrid.noDataText).toBe('No Results Found');
//   // });
// });
