import { DxDataGridComponent } from 'devextreme-angular';
import { timer, of, ReplaySubject, BehaviorSubject } from 'rxjs';
import * as _ from 'lodash';
import { filter, map, switchMap, mapTo, takeWhile, take, delay, tap, audit, debounce, debounceTime } from 'rxjs/operators';
import { Injectable, OnDestroy } from '@angular/core';
import { Guid } from 'guid-typescript';

@Injectable() // Purposely not providing at root level, this service is not intended to be used as a singleton.
export class GridRowManagerService<T extends { id: string }> {

  private isAlive = true;
  private gridItems: T[] = [];
  private newRowModel: NewRowModel<T>;
  private newRowEditing = new ReplaySubject<{ id: string, rowIndex: number, isEditing: boolean }>(1);
  private autoEditNewRow = new ReplaySubject(1);
  private addedRow = new ReplaySubject<T>(1);
  private updatedRow = new ReplaySubject<T>(1);
  private deletedRow = new ReplaySubject<T>(1);
  private config: NewRowConfig<T>;
  private editingRowIndex = -1;
  private _dataGrid: DxDataGridComponent;
  private initalized$ = new ReplaySubject(1);
  private dataSourceUpdate$ = new ReplaySubject(1);
  /**
   * Emits when a newly added row has passed validation.
   */
  rowAdded$;

  /**
   * Emits when an existing row has been modified and is valid.
   */
  rowUpdated$;

  /**
   * Emits when an existing row has been removed.
   */
  rowDeleted$;

  get dataGrid() { return this._dataGrid }

  constructor() {

    this.rowAdded$ = this.addedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      filter(added => added.id === this.newRowModel.key),
      map((item) => _.cloneDeep(item)),
    );
    this.rowDeleted$ = this.deletedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      map((item) => _.cloneDeep(item)),
    );
    this.rowUpdated$ = this.updatedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      filter(updated => updated.id !== this.newRowModel.key),
      map((item) => _.cloneDeep(item)),
    );

    this.setupNewRowEditingStream();

    this.setupAutoEditNewRowStream();

    this.setupDatasourceUpdateStream();
  }

  initialize(dataGrid: DxDataGridComponent, config: NewRowConfig<T>, data: T[] = null) {
    if (!dataGrid || !dataGrid.instance) {
      throw ('Grid instance not defined. Check grid has been initalised');
    }

    this._dataGrid = dataGrid;
    this.config = <NewRowConfig<T>>config;

    // Hook up necessary events
    this.dataGrid.instance.on('rowValidating', this.onRowValidating);
    this.dataGrid.instance.on('rowUpdating', this.onRowUpdating);
    this.dataGrid.instance.on('rowRemoved', this.onRowRemoved);
    this.dataGrid.instance.on('keyDown', this.onKeyDown);
    this.dataGrid.instance.on('optionChanged', this.onOptionChanged);
    this.dataGrid.instance.on('contentReady', this.onContentReady);
    this.dataGrid.instance.on('rowPrepared', this.onRowPrepared);
  
    this.dataGrid.editing.selectTextOnEditStart = true;
    this.dataGrid.scrolling.mode = 'virtual';
    this.dataGrid.paging.enabled = true;
    this.dataGrid.paging.pageSize = 100;
    this.dataGrid.repaintChangesOnly = true;
    this.dataGrid.ngOnDestroy = () => this.isAlive = false;

    // Add an "inserted" column to allow for sorting the new row at the specified position.
    this.dataGrid.instance.addColumn({ dataField: 'inserted', sortOrder: config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0, visible: false });

    this.newRowModel = new NewRowModel(_.cloneDeep(config.newRowData));

    for (const property in config.newRowData) {
      // Sorting with auto add behavior is not reliable as the row gets sorted as soon as we save resulting in the wrong field being in edit mode after the sort. 
      // Disabling when configured in this mode.
      if (config.autoAddNewRow) {
        this.dataGrid.instance.columnOption(property, 'allowSorting', false);
      }

      const columnOptions = this.dataGrid.instance.columnOption(property);
      if(!columnOptions) continue;

      this.newRowModel.columnInfo[columnOptions.visibleIndex] = { isRequired: false, hasPassedRequiredValidation: false };
      const requiredRuleIndex = (columnOptions.validationRules || []).findIndex(x => x.type === 'required');

      if (config.newRowData[property] !== null || requiredRuleIndex === -1) continue;

      this.newRowModel.columnInfo[columnOptions.visibleIndex].isRequired = true;
      columnOptions.validationRules[requiredRuleIndex] = {
        type: 'custom',
        message: columnOptions.validationRules[requiredRuleIndex].message,
        validationCallback: (e) => {
          if (e.data.id !== this.newRowModel.key || this.newRowModel.areAllRequiredFieldsValid) {
            return this.validateRequired(e.data[property]);
          }
          else if (e.data['inserted'] && e.data.id === this.newRowModel.key) {
            const columnInfo = this.newRowModel.columnInfo[columnOptions.visibleIndex];
            columnInfo.hasPassedRequiredValidation = this.validateRequired(e.data[property]);
            return true; // Always report validation as having passed for a new row to the grid.
          }
        }
      }
      this.dataGrid.instance.columnOption(property, 'validationRules', columnOptions.validationRules);
    }

    if (data) {
      this.setDataSource(data);
    }

    this.initalized$.next(true);
  }

  /**
   * Sets the datasource of the grid. Items will be cloned.
   */
  setDataSource(data: T[]) {
    this.dataSourceUpdate$.next(data);
  }

  /**
   * Calls the specified update function passing any item that matches the id.
   * 
   * If the item is not found the update function will not be called.
   */
  applyHotUpdate(id: string, update: (item: T) => T) {
    const localItem = this.gridItems.find(x => x.id === id);
    if (!localItem) return false;

    const updatedItem = update(_.cloneDeep(localItem));

    for (const property in updatedItem) {
      if (localItem[property] !== updatedItem[property]) {
        localItem[property] = updatedItem[property]
      }
    }

    return true;
  }

  /**
   * Adds a new row to the grid at the position specifed by newRowPosition as part of the configuration.
   * 
   * An added row will not emit as having being added until all fields are valid.
   */
  addRow() {
    if (this.newRowModel.key && !this.newRowModel.areAllRequiredFieldsValid) {
      this.editCell(this.newRowModel.rowIndex, 0);
      return; // Current new row is invalid
    }

    // No native way to check for invalid cells. We would need to track this ourselves similar to the new row model but for all rows.
    if (this.dataGrid.instance.getRowElement(this.editingRowIndex) && this.dataGrid.instance.getRowElement(this.editingRowIndex).length === 1 &&
      this.dataGrid.instance.getRowElement(this.editingRowIndex)[0].getElementsByClassName('dx-datagrid-invalid')[0]) {
      return; // Existing row is invalid
    }
    this.gridItems.forEach(item => { delete item['inserted'] });
    const newRowData = this.newRowModel.initalizeNewRow();
    this.gridItems.push(newRowData);
    this.newRowModel.rowIndex = this.config.newRowPosition === 'top' ? 0 : this.gridItems.length - 1;
    return newRowData.id;
  }

  /**
   * Remove the row matching the specified id from the grid.
   */
  deleteRow(id: string) {
    const targetIndex = this.dataGrid.instance.getRowIndexByKey(this.gridItems.find(item => item.id === id));
    if (targetIndex === undefined) return;

    if (this.editingRowIndex !== -1) {
      this.dataGrid.instance.cancelEditData();
    }

    this.dataGrid.instance.deleteRow(targetIndex);

    return id;
  }

  private onOptionChanged = (e) => {
    // Maintain "inserted" as the primary sort so that a newly added row always appear at the required position.
    if (e.fullName.indexOf('.sortOrder') > 1) {
      this.dataGrid.instance.columnOption('inserted', { sortOrder: this.config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0 });
    }
  }

  private onContentReady = (e) => {
    if (!this.newRowModel) return;

    if (!this.newRowModel.hasScrolledIntoView && this.config.newRowPosition === 'bottom') {
      this.newRowModel.hasScrolledIntoView = true;
      setTimeout(() => {
        var scrollable = this.dataGrid.instance.getScrollable();
        scrollable.scrollTo(scrollable.scrollHeight());
        this.autoEditNewRow.next();
      }, 100);
    }

    // Automatically enter the first cell of a new row into edit mode when:
    // - The row has been automatically inserted at first load.
    // - The row has been automatically inserted and no other rows exist (occurs when a single new row is deleted).
    // - The row has been manually inserted.
    if ((!this.newRowModel.hasBeenAutoEdited) &&
      this.config.autoAddNewRow && this.newRowModel.key && this.editingRowIndex === -1 ||
      this.config.autoAddNewRow && this.newRowModel.key && this.gridItems.length === 1 ||
      !this.config.autoAddNewRow && this.newRowModel.key) {
      this.autoEditNewRow.next();
    }
  }

  private onRowPrepared = (e) => {
    if (e.isEditing) {
      this.editingRowIndex = e.rowIndex;
    }
    if (e.isEditing && e.data.id === this.newRowModel.key) {
      this.newRowEditing.next({ id: e.data.id, rowIndex: e.rowIndex, isEditing: true });
    }
    else if (!e.isEditing && this.editingRowIndex !== -1 && e.data && e.data.id === this.newRowModel.key) {
      this.newRowEditing.next({ id: e.data.id, rowIndex: e.rowIndex, isEditing: false });
    }
  }

  /**
   * Fires on every cell change where the value was modified except for where the column specifies a custom validator.
  */
  private onRowValidating = (e) => {
    if (!e.isValid && !e.brokenRules.find(x => !x.isValid)) {
      e.isValid = true; // Edge case for new row where it is being reported invalid but no rules have actually been broken.
    }
    else if (!e.isValid) {
      this.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  /**
  * Fires on every cell change if validation was successful.
  * Note: This event will always fire for a new row that is being edited regardless of if "required" validations have failed as we purposely bypass them.
  */
  private onRowUpdating = (e) => {
    // Don't save if this is a new row and all the required fields have not been filled.
    // When in manual add mode we could have a race condition between the new row becoming valid and the user manually adding another new row. 
    // The model could be re-initalized (resulting in the valid flags being reset) at the same time this event fires and the save being lost.
    // A safer approach would be to check at the point of adding the row if all fields are valid and if so wait for the expected row added to finish before adding another.
    if (e.key.id === this.newRowModel.key && !this.newRowModel.areAllRequiredFieldsValid) {
      return;
    }

    const updateIndex = this.gridItems.findIndex(x => x.id === e.key.id);

    for (const property in e.newData) {
      this.gridItems[updateIndex][property] = e.newData[property]
    }
    if (e.key.id === this.newRowModel.key) {
      this.addedRow.next(this.gridItems[updateIndex]);
      if (this.config.autoAddNewRow) this.addRow();
    }
    else {
      this.updatedRow.next(this.gridItems[updateIndex]);
    }
  }

  private onRowRemoved = (e) => {
    if (e.key['inserted'] && !this.newRowModel.areAllRequiredFieldsValid) {
      this.newRowModel.reset();
      if (this.config.autoAddNewRow) this.addRow();
    }
    else {
      this.newRowModel.rowIndex = this.config.newRowPosition === 'top' ? 0 : this.gridItems.length - 1;
      this.deletedRow.next(e.key);
    }
  }

  private onKeyDown = (e) => {
    if (!this.config.autoAddNewRow && e.event.key === 'Escape' && this.editingRowIndex === this.newRowModel.rowIndex && !this.newRowModel.areAllRequiredFieldsValid) {
      this.editingRowIndex = -1;
      this.newRowModel.reset();
      this.gridItems.pop()
    }
  }

  private focusCell(rowIndex, visbleColumnIndex) {
    const cellForEdit = this.dataGrid.instance.getCellElement(Number(rowIndex), Number(visbleColumnIndex));
    this.dataGrid.instance.focus(cellForEdit);
  }

  private editCell(rowIndex, visbleColumnIndex) {
    this.dataGrid.instance.editCell(Number(rowIndex), Number(visbleColumnIndex));
  }

  private validateRequired = (value) => {
    const isValid = !(value === null || value === undefined || (value.toString().trim() === ''))
    return isValid;
  }

  private setupNewRowEditingStream() {
    // When in manual add mode we need to identify when a newly added row has finished editing so that we can remove the "inserted" flag resulting in the
    // row being sorted as per the other items in the grid.
    // As we don't have a specific action for this we are assuming that if the user stops editing and does not edit again within a 1/4 second that they 
    // have finished.
    // When in auto add mode the action of adding a new row clears this flag automatically.
    this.newRowEditing.pipe(
      takeWhile(_ => this.isAlive),
      filter(cellEdit => cellEdit.rowIndex === this.newRowModel.rowIndex),
      switchMap(cellEdit => !cellEdit.isEditing ? timer(250).pipe(take(1), mapTo(true)) : of(false)),
      filter(finishedEdit => finishedEdit && this.newRowModel.areAllRequiredFieldsValid),
    )
      .subscribe(() => {
        this.editingRowIndex = -1;
        this.gridItems.forEach(i => delete i['inserted']);
        this.dataGrid.instance.refresh(); // Neccessary to re-apply sorting.
      });
  }

  private setupAutoEditNewRowStream() {
    this.autoEditNewRow.pipe(
      takeWhile(() => this.isAlive),
      filter(()=> this.newRowModel.rowIndex !== this.editingRowIndex || !this.newRowModel.hasBeenAutoEdited),
      debounceTime(100), // Need slight delay to make sure previous edit has finished before editing again, also screen out too many requests via content ready.
    )
      .subscribe(() => {
        this.newRowModel.hasBeenAutoEdited = true;
        const targetIndex = this.config.newRowPosition === 'top' ? 0 : this.dataGrid.instance.getRowIndexByKey(this.gridItems.find(x => x.id === this.newRowModel.key));
        this.focusCell(targetIndex, 0);
        this.editCell(targetIndex, 0);
      });
  }

  private setupDatasourceUpdateStream() {
    this.dataSourceUpdate$.pipe(
      audit(_ => this.initalized$),
      map(data => _.cloneDeep(data))
    )
    .subscribe(items => {
      this.gridItems = items;
      this.dataGrid.dataSource = this.gridItems;

      if (this.config.autoAddNewRow && !this.newRowModel.key) {
        this.newRowModel.reset();
        this.addRow();
      }
    });
  }
}

/**
 * Class used to handle internal state for the new row.
 */
class NewRowModel<T> {
  key: string;
  rowIndex: number = -1;
  defaultData: T;
  hasBeenAutoEdited = false;
  hasScrolledIntoView = false;
  columnInfo: {
    [columnIndex: number]: {
      /**
       * A required field is one that is specified as part of the defaultData with a null value while also having a required validator defined to implement the required constraint.
       **/
      isRequired: boolean;
      hasPassedRequiredValidation: boolean;
    }
  } = {};

  constructor(defaultData: T) {
    this.reset();
    this.defaultData = defaultData;
  }

  initalizeNewRow(): T {
    this.reset();

    const item = _.cloneDeep(this.defaultData);
    item.id = Guid.create().toString(); // could we set a local id instead??
    item['inserted'] = true;

    this.key = item.id;

    return item;
  }

  reset() {
    this.key = undefined;
    this.rowIndex = -1;
    this.hasBeenAutoEdited = false;
    this.hasScrolledIntoView = false;
    for (const columnIndex in this.columnInfo) {
      this.columnInfo[columnIndex].hasPassedRequiredValidation = false;
    }
  }

  get areAllRequiredFieldsValid() {
    for (const columnIndex in this.columnInfo) {
      if (this.columnInfo[columnIndex].isRequired && !this.columnInfo[columnIndex].hasPassedRequiredValidation) {
        return false;
      }
    }
    return true;
  }
}

/**
 * Class used to provide configuration options of the new row.
 */
export class NewRowConfig<T> {
  /**
   * The position the new row will appear in the grid.
   * 
   * The default is at the bottom of the grid.
   */
  newRowPosition: 'top' | 'bottom' = 'bottom';

  /**
   * Default data that is to be used for the new row.
   * 
   * Values of null will be inserted as empty.
   */
  newRowData: Omit<T, 'id'>;

  /**
   * When set to 'true' a new row will be inserted on first load and every time the current new row passes validation.
   * 
   * When set to 'false' (default) a new row will only be added with a call to addNewRow and only if existing rows are valid.
   * 
   * The new row will be added at the configured position.
   * 
   * Column sorting will be disabled when this option is enabled.
   */
  autoAddNewRow = false;
}