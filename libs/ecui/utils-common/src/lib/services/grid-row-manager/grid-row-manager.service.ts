// import { timer, of, ReplaySubject } from 'rxjs';
// import * as _ from 'lodash';
// import { filter, map, switchMap, mapTo, takeWhile, take, delay, tap, audit, debounceTime } from 'rxjs/operators';
// import { Injectable } from '@angular/core';
// import { NewRowModel } from './new-row.model';
// import { NewRowConfig } from './new-row.config';
// import { AptrinsicService } from '@twineworkspace/gainsight';
// import { KeyboardEventKey } from 'libs/ui-common/src/lib/components/common/keyboard';
//commenting the file since it is not used
// @Injectable() // Purposely not providing at root level, this service is not intended to be used as a singleton.
// export class GridRowManagerService<T extends { id: string }> {
//   private isAlive = true;
//   private gridItems: T[] = [];
//   private newRowModel: NewRowModel<T>;
//   private newRowEditing = new ReplaySubject<{ id: string, isEditing: boolean }>(1);
//   private addedRow = new ReplaySubject<T>(1);
//   private updatedRow = new ReplaySubject<T>(1);
//   private deletedRow = new ReplaySubject<T>(1);
//   private config: NewRowConfig<T>;
//   private editingRowIndex = -1;
//   private editingRowId = null;
//   private initalized$ = new ReplaySubject(1);
//   private dataSourceUpdate$ = new ReplaySubject(1);
//   private lastKeyPress = '';
//   private addRowTrigger = '';
//   private cellEditDataField = '';
//   private originalCellValue = undefined;
//   private noDataText = '';

//   /**
//    * Emits when a newly added row has passed validation.
//    */
//   rowAdded$;

//   /**
//    * Emits when an existing row has been modified and is valid.
//    */
//   rowUpdated$;

//   /**
//    * Emits when an existing row has been removed.
//    */
//   rowDeleted$;

//   constructor(private aptrinsic: AptrinsicService) {
//     this.rowAdded$ = this.addedRow.asObservable().pipe(
//       takeWhile(() => this.isAlive),
//       map((item) => _.cloneDeep(_.omit(item, 'inserted')))
//     );
//     this.rowDeleted$ = this.deletedRow.asObservable().pipe(
//       takeWhile(() => this.isAlive),
//       map((item) => _.cloneDeep(item)),
//     );
//     this.rowUpdated$ = this.updatedRow.asObservable().pipe(
//       takeWhile(() => this.isAlive),
//       map((item) => _.cloneDeep(item)),
//     );

//     this.onEditingStart = this.onEditingStart.bind(this);
//     this.onRowUpdating = this.onRowUpdating.bind(this);
//   }

//   initialize(config: NewRowConfig<T>, data: T[] = null, noDataText = 'No Data') {
//     // if (!dataGrid || !dataGrid.instance) {
//     //   throw ({ error: 'Grid has not been initialized. Check the that the grid has been provided within or after ngAfterViewInit' });
//     // }

//     // this._dataGrid = dataGrid;
//     // this.config = <NewRowConfig<T>>config;

//     // // Hook up necessary events
//     // this.dataGrid.instance.on('rowValidating', this.onRowValidating);
//     // this.dataGrid.instance.on('rowUpdating', this.onRowUpdating);
//     // this.dataGrid.instance.on('rowRemoved', this.onRowRemoved);
//     // this.dataGrid.instance.on('keyDown', this.onKeyDown);
//     // this.dataGrid.instance.on('cellClick', this.onCellClick);
//     // this.dataGrid.instance.on('editingStart', this.onEditingStart);
//     // this.dataGrid.instance.on('optionChanged', this.onOptionChanged);
//     // this.dataGrid.instance.on('rowPrepared', this.onRowPrepared);
//     // this.dataGrid.customizeExportData = this.customizeExportData;

//     // this.dataGrid.editing.selectTextOnEditStart = true;
//     // this.dataGrid.scrolling.mode = 'virtual';
//     // this.dataGrid.paging.enabled = true;
//     // this.dataGrid.paging.pageSize = 100;
//     // this.dataGrid.repaintChangesOnly = true;
//     // this.dataGrid.ngOnDestroy = () => this.isAlive = false;
//     // this.dataGrid.noDataText = '';
//     // this.noDataText = noDataText;

//     // // Add an "inserted" column to allow for sorting the new row at the specified position.
//     // this.dataGrid.instance.addColumn({ dataField: 'inserted', sortOrder: config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0, visible: false });

//     // this.newRowModel = new NewRowModel(_.cloneDeep(config.newRowData), this.dataGrid);

//     // // tslint:disable-next-line: forin
//     // for (const property in config.newRowData) {

//     //   // Sorting with auto add behavior is not reliable as the row gets sorted as soon as we save resulting in the wrong field being in edit mode after the sort.
//     //   // Disabling when configured in this mode.
//     //   if (config.autoAddNewRow) {
//     //     this.dataGrid.instance.columnOption(property, 'allowSorting', false);
//     //   }

//     //   const columnOptions = this.dataGrid.instance.columnOption(property);
//     //   if (!columnOptions) continue;

//     //   this.newRowModel.columnInfo[columnOptions.visibleIndex] = { isRequired: false, hasPassedRequiredValidation: false };
//     //   const requiredRuleIndex = (columnOptions.validationRules || []).findIndex(x => x.type === 'required');

//     //   if (config.newRowData[property] !== null || requiredRuleIndex === -1) continue;

//     //   this.newRowModel.columnInfo[columnOptions.visibleIndex].isRequired = true;
//     //   columnOptions.validationRules[requiredRuleIndex] = {
//     //     type: 'custom',
//     //     message: columnOptions.validationRules[requiredRuleIndex].message,
//     //     validationCallback: (e) => {
//     //       if (!this.newRowModel.key || (e.data.id !== this.newRowModel.key.id || this.newRowModel.areAllRequiredFieldsValid)) {
//     //         return this.validateRequired(e.data[property]);
//     //       }
//     //       else if (e.data['inserted'] && e.data.id === this.newRowModel.key.id) {
//     //         const columnInfo = this.newRowModel.columnInfo[columnOptions.visibleIndex];
//     //         columnInfo.hasPassedRequiredValidation = this.validateRequired(e.data[property]);
//     //         return true; // Always report validation as having passed for a new row to the grid.
//     //       }
//     //     }
//     //   }
//     //   this.dataGrid.instance.columnOption(property, 'validationRules', columnOptions.validationRules);
//     //}

//     if (data) {
//       this.setDataSource(data);
//     }

//    // this.setupNewRowAutoAddStream();
//     this.setupNewRowAutoEditStream();
//     this.setupNewRowFinishedEditingStream();
//    // this.setupDatasourceUpdateStream();

//     this.initalized$.next(true);
//   }

//   /**
//    * Sets the datasource of the grid. Items will be cloned.
//    */
//   setDataSource(data: T[]) {
//     this.dataSourceUpdate$.next(data);
//   }

//   /**
//    * Calls the specified update function passing any item that matches the id.
//    *
//    * If the item is not found the update function will not be called.
//    */
//   applyHotUpdate(id: string, update: (item: T) => T) {
//     const localItem = this.gridItems.find(x => x.id === id);
//     if (!localItem) return false;

//     const updatedItem = update(_.cloneDeep(localItem));

//     for (const property in updatedItem) {
//       if (localItem[property] !== updatedItem[property]) {
//         localItem[property] = updatedItem[property]
//       }
//     }

//     return true;
//   }

//   /**
//    * Adds a new row to the grid at the position specifed by newRowPosition as part of the configuration.
//    *
//    * An added row will not emit as having being added until all fields become valid.
//    */
//   // addRow(addInEditMode: boolean = true) {
//   //   if (this.newRowModel.key && !this.newRowModel.areAllRequiredFieldsValid) {
//   //     this.editCell(this.newRowModel.rowIndex, 0);
//   //     return; // Current new row is invalid
//   //   }

//   //   this.gridItems.forEach(i => delete i['inserted']);
//   //   const newRowData = this.newRowModel.initalizeNewRow(addInEditMode);
//   //   this.gridItems.push(newRowData);

//   //   if (this.config.aptrinsicPrefix && this.addRowTrigger) {
//   //     this.aptrinsic.aptrinsicTrack(this.config.aptrinsicPrefix + ' ' + this.aptrinsic.GridSuffix_Added, { [this.aptrinsic.Trigger]: this.addRowTrigger });
//   //   }

//   //   return newRowData.id;
//   // }

//   /**
//    * Remove the row matching the specified id from the grid.
//    */
//   deleteRow(id: string) {
//     // const targetIndex = this.dataGrid.instance.getRowIndexByKey(this.gridItems.find(item => item.id === id));
//     // if (targetIndex === undefined) return;

//     // if (this.editingRowIndex !== -1) {
//     //   this.dataGrid.instance.cancelEditData();
//     // }
//     // this.dataGrid.instance.deleteRow(targetIndex);

//     return id;
//   }

//   // private onOptionChanged = (e) => {
//   //   // Maintain "inserted" as the primary sort so that a newly added row always appear at the required position.
//   //   if (e.fullName.indexOf('.sortOrder') > 1) {
//   //     // this.dataGrid.instance.columnOption('inserted', { sortOrder: this.config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0 });
//   //   }
//   // }

//   /**
//    * Fires everytime a row is rendered and provides information if the row is being edited or not.
//    * Using this event to keep track of which row is currently being edited if any.
//    */
//   // private onRowPrepared = (e) => {
//   //   if (e.isEditing) {
//   //     this.editingRowIndex = e.rowIndex;
//   //     this.editingRowId = e.data.id;
//   //     if (this.newRowModel.key && e.data.id === this.newRowModel.key.id) {
//   //       this.newRowEditing.next({ id: e.data.id, isEditing: true });
//   //     }
//   //   }
//   //   else if (!e.isEditing && e.rowIndex === this.editingRowIndex) {
//   //     this.editingRowIndex = -1;
//   //     this.editingRowId = null;
//   //     if (this.newRowModel.key && e.data && e.data.id === this.newRowModel.key.id) {
//   //       this.newRowEditing.next({ id: e.data.id, isEditing: false });
//   //     }
//   //   }
//   // }

//   /**
//    * Prevent the auto inserted row being exported.
//    */
//   // private customizeExportData = (columns, rows) => {
//   //   if (this.config.autoAddNewRow) {
//   //     if (this.config.newRowPosition === 'top') {
//   //       rows.shift();
//   //     }
//   //     else {
//   //       rows.pop();
//   //     }
//   //   }
//   // }

//   /**
//    * Fires on every cell change where the value was modified except for where the column specifies a custom validator.
//   */
//   // private onRowValidating = (e) => {
//   //   if (!e.isValid && !e.brokenRules.find(x => !x.isValid)) {
//   //     e.isValid = true; // Edge case for new row where it is being reported invalid but no rules have actually been broken.
//   //   }
//   //   else if (!e.isValid) {
//   //     this.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
//   //   }
//   // }

//   /**
//   * Fires on every cell change if validation was successful.
//   * Note: This event will always fire for a new row that has been edited regardless of if "required" validations fail as we purposely bypass them.
//   */
//   private onRowUpdating = (e) => {
//     const newValue = this.cellEditDataField ? e.newData[this.cellEditDataField] : undefined;
//     if (newValue !== undefined && newValue !== this.originalCellValue) {
//       this.aptrinsic.aptrinsicTrack(this.config.aptrinsicPrefix + ' ' + this.cellEditDataField + ' ' + this.aptrinsic.GridSuffix_Changed,
//         { [this.aptrinsic.Trigger]: this.addRowTrigger });
//     }

//     // Don't save if this is a new row and all the required fields have not been filled.
//     // When in manual add mode we could have a race condition between the new row becoming valid and the user manually adding another new row.
//     // The model could be re-initalized (resulting in the valid flags being reset) at the same time this event fires and the save being lost.
//     // A safer approach would be to check at the point of adding the row if all fields are valid and if so wait for the expected row added to finish before adding another.
//     if (this.newRowModel.key && e.key.id === this.newRowModel.key.id && !this.newRowModel.areAllRequiredFieldsValid) {
//       return;
//     }

//     const updateIndex = this.gridItems.findIndex(x => x.id === e.key.id);
//     // tslint:disable-next-line: forin
//     for (const property in e.newData) {
//       this.gridItems[updateIndex][property] = e.newData[property]
//     }
//     if (this.newRowModel.key && e.key.id === this.newRowModel.key.id) {
//       this.addedRow.next(this.gridItems[updateIndex]);
//     }
//     else {
//       this.updatedRow.next(this.gridItems[updateIndex]);
//     }
//   }

//   /**
//    * Fired when a row is removed from the grid.
//    * The grid uses the datasource "key" value to perform deletes. When bound directly to an array this "key" value is the underlying data object in the array.
//    * Refreshing the datasource replaces the underlying items and the grid fails to delete as the object equality has changed.
//    * the id field as the key and and manage the data updates using the store interface.
//    */
//   // private onRowRemoved = (e) => {
//   //   if (e.key['inserted'] && !this.newRowModel.areAllRequiredFieldsValid) {
//   //     this.newRowModel.reset();
//   //     if (this.config.autoAddNewRow) this.addRow();
//   //   }
//   //   else {
//   //     const deleteIndex = this.gridItems.findIndex(x => x.id === e.key.id);
//   //     if (deleteIndex !== -1) this.gridItems.splice(deleteIndex, 1);
//   //     this.deletedRow.next(e.key);
//   //   }
//   // }

//   // private onKeyDown = (e) => {
//   //   this.lastKeyPress = e.event.key;

//     // if (!this.config.autoAddNewRow && e.event.key === 'Escape' && this.newRowModel.key && this.editingRowIndex === this.newRowModel.rowIndex && !this.newRowModel.areAllRequiredFieldsValid) {
//     //   this.newRowModel.reset();
//     //   this.gridItems.pop()
//     // }

//     // Editing a new row using the tab key to move between cells will, when the row is valid, create another new row in preperation for the user to continue input.
//     // The below is to put that subsequent new row into edit mode when the user presses the enter key, signifying the end of the current row edit has occured.
//     // if (this.config.autoAddNewRow && e.event.key === KeyboardEventKey.Enter && this.newRowModel.key && this.editingRowIndex !== -1) {
//     //   this.addRowTrigger = 'Enter';
//     //   const lastEditedIndex = this.editingRowIndex; // Grab the editing index as it stands before the edit completes, else it would be -1 at the point of evaluation below.
//       // setTimeout(() => { // Delay to allow the cell edit to finish.
//       //   const adjacentToNewRowIndex = this.config.newRowPosition === 'bottom' ? this.newRowModel.rowIndex - 1 : this.newRowModel.rowIndex + 1;
//       //   if (lastEditedIndex === adjacentToNewRowIndex) {
//       //     this.focusCell(this.newRowModel.rowIndex, 0);
//       //     setTimeout(() => this.editCell(this.newRowModel.rowIndex, 0), 10); // Delay to allow focus to finish.
//       //   }
//       // }, 200);
//   //   }

//   //   if (e.event.key === 'Tab') {
//   //     this.addRowTrigger = 'Tab';
//   //   }
//   // }

//   // private onCellClick = (e) => {
//   //   this.addRowTrigger = 'Click';
//   // }

//   private onEditingStart = (e) => {
//     this.cellEditDataField = e.column.dataField
//     this.originalCellValue = e.data[this.cellEditDataField];
//   }

//  // private focusCell(rowIndex, visbleColumnIndex) {
//     // const cellForEdit = this.dataGrid.instance.getCellElement(Number(rowIndex), Number(visbleColumnIndex));
//     // this.dataGrid.instance.focus(cellForEdit);
//  // }

//  // private editCell(rowIndex, visbleColumnIndex) {
//     // this.dataGrid.instance.editCell(Number(rowIndex), Number(visbleColumnIndex));
//   //}

//   // private validateRequired = (value) => {
//   //   const isValid = !(value === null || value === undefined || (value.toString().trim() === ''))
//   //   return isValid;
//   // }

//   /**
//    * Identifies when a newly added row has finished editing so that the "inserted" flag can be removed resulting in the row
//    * being sorted as per the other items in the grid.
//    * As we don't have a specific action for this we are assuming that if the user stops editing and does not edit again within a 1/4 second
//    * that they have finished.
//   */
//   private setupNewRowFinishedEditingStream() {
//     this.newRowEditing.pipe(
//       takeWhile(_ => this.isAlive && !this.config.autoAddNewRow),
//       switchMap(cellEdit => !cellEdit.isEditing ? timer(250).pipe(take(1), mapTo(true)) : of(false)),
//       filter(finishedEdit => finishedEdit && this.newRowModel.areAllRequiredFieldsValid),
//     )
//       .subscribe(() => {
//         // this.dataGrid.instance.closeEditCell();
//         // this.gridItems.forEach(i => delete i['inserted']);
//         // this.newRowModel.reset();
//         // this.dataGrid.instance.refresh(); // Neccessary to re-apply sorting.
//       });
//   }

//   /**
//    * Automatically adds another new row after the current new row has been emitted.
//    * The new row will be scrolled into view.
//   */
//   // private setupNewRowAutoAddStream() {
//   //   this.addedRow.asObservable().pipe(
//   //     takeWhile(() => this.isAlive && this.config.autoAddNewRow),
//   //     map(() => this.lastKeyPress === KeyboardEventKey.Enter),
//   //     tap(addInEditMode => this.addRow(addInEditMode)),
//   //     filter(addInEditMode => !addInEditMode), // Row not added in edit mode and so has to be manually scrolled to in order to keep it in view.
//   //     delay(100), // Delay so that the new row has had a chance to be rendered after which we can scroll. Probably should be handled outside of this stream.
//   //     tap(() => {
//   //       // const scrollable = this.dataGrid.instance.getScrollable();
//   //       // scrollable.scrollTo(scrollable.scrollHeight());
//   //     })
//   //   )
//   //     .subscribe()
//   // }

//   /**
//    * Automatically puts a newly added row into edit mode unless configured otherwsie.
//   */
//   private setupNewRowAutoEditStream() {
//     // this.dataGrid.onContentReady.pipe(
//     //   takeWhile(() => this.isAlive),
//     //   filter(_ => (this.newRowModel.key && this.newRowModel.isAutoEditRequired)),
//     //   debounceTime(200), // Delay to make sure the previous edit has completed before editing again and also filter many requests.
//     // )
//     //   .subscribe(() => {
//     //     this.newRowModel.isAutoEditRequired = false;
//     //     this.focusCell(this.newRowModel.rowIndex, 0);
//     //     this.editCell(this.newRowModel.rowIndex, 0);
//     //   });
//   }

//   /**
//    * Wait for initialization to complete before setting the datasource.
//    * Items within the datasource are replaced instead of the datasource being replaced outright to
//    * preserve the adding / editing row.
//   */
//   // private setupDatasourceUpdateStream() {
//   //   this.dataSourceUpdate$.pipe(
//   //     audit(_ => this.initalized$.pipe(take(1))),
//   //     map(items => _.cloneDeep(items)),
//   //   )
//   //     .subscribe(items => {
//   //       // if (!this.dataGrid.dataSource) {
//   //       //   this.dataGrid.dataSource = this.gridItems = items;
//   //       //   this.dataGrid.noDataText = this.noDataText;
//   //       // }
//   //       // else
//   //       {
//   //         for (let i = 0; i <= items.length - 1; i++) {
//   //           if (this.editingRowId === items[i].id) { continue; } // Never overwrite the currently editing row.

//   //           const index = this.gridItems.findIndex(x => x.id === items[i].id);
//   //           if (index === -1) continue;  // Don't add items we don't know about, need to deal with concurrency and also rollback of deleted.

//   //           this.gridItems[index] = items[i];
//   //         }
//   //       }

//   //       if (this.config.autoAddNewRow && !this.newRowModel.key) {
//   //         this.newRowModel.reset();
//   //         this.addRow();
//   //       }
//   //     });
//   // }
// }
