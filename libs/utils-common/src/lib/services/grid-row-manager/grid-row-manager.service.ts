import { DxDataGridComponent } from 'devextreme-angular';
import { timer, of, ReplaySubject } from 'rxjs';
import * as _ from 'lodash';
import { filter, map, switchMap, mapTo, takeWhile, take, delay, tap } from 'rxjs/operators';
import { Injectable, OnDestroy } from '@angular/core';
import { Guid } from 'guid-typescript';

@Injectable() // Purposely not providing at root level, this service is not intended to be used as a singleton.
export class GridRowManagerService<T extends { id: string }> {

  private isAlive = true;
  private gridItems: T[] = [];
  private newRowModel: NewRowModel<T>;
  private cellEditing = new ReplaySubject<{ id: string, rowIndex: number, columnIndex: number, isEditing: boolean }>(1);
  private autoEditNewRow = new ReplaySubject<{ rowIndex: string | number, columnIndex: string | number }>(1);
  private addedRow = new ReplaySubject<T>(1);
  private updatedRow = new ReplaySubject<T>(1);
  private deletedRow = new ReplaySubject<T>(1);
  private config: NewRowConfig<T>;
  private editingRowIndex = -1;
  private rowIndexMap: { [itemId: string]: number } = {};
  private _dataGrid: DxDataGridComponent;

  /**
   * Emits when a new added row has passed validation.
   */
  rowAdded$;

  /**
   * Emits when row has been modified and is valid.
   */
  rowUpdated$;
  rowDeleted$;

  get dataGrid() { return this._dataGrid }

  constructor() {

    this.rowAdded$ = this.addedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      filter(updated => updated.id === this.newRowModel.key),
      map((item) => _.cloneDeep(item))
    );
    this.rowDeleted$ = this.deletedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      map((item) => _.cloneDeep(item)),
    );
    this.rowUpdated$ = this.updatedRow.asObservable().pipe(
      takeWhile(() => this.isAlive),
      filter(updated => updated.id !== this.newRowModel.key),
      map((item) => _.cloneDeep(item))
    );

    // Identify when a newly added row has finished editing. As we don't have a specific action for this we are assuming
    // that if the user stops editing and does not edit again within 1 second that they have finished. This will then remove
    // the "inserted" flag so that the row is sorted as per the existing items in the grid.
    this.cellEditing.pipe(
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

    this.autoEditNewRow.pipe(
      takeWhile(() => this.isAlive),
      filter(() => !this.newRowModel.hasBeenAutoEdited),
      delay(50), // Need slight delay to make sure previous edit has finished before editing again.
    )
      .subscribe(() => {
        this.newRowModel.hasBeenAutoEdited = true;
        this.focusCell(this.newRowModel.rowIndex, 0);
        this.editCell(this.newRowModel.rowIndex, 0);
      });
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
    this.dataGrid.instance.on('editorPreparing', this.onEditorPreparing);
    this.dataGrid.instance.on('keyDown', this.onKeyDown);
    this.dataGrid.instance.on('optionChanged', this.onOptionChanged);
    this.dataGrid.instance.on('contentReady', this.onContentReady);
    this.dataGrid.instance.on('rowPrepared', this.onRowPrepared);

    // Add an "inserted" column to allow for sorting the new row at the specified position.
    this.dataGrid.instance.addColumn({ dataField: 'inserted', sortOrder: config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0, visible: false });

    this.newRowModel = new NewRowModel(_.cloneDeep(config.newRowData));

    for (const property in config.newRowData) {
      const columnOptions = this.dataGrid.instance.columnOption(property);
      if (!columnOptions || columnOptions.dataField === 'id') continue;

      // NOTE: We are keyed from the visible index which can start from either 1 or 0 depending on any hidden columns which is inconsistent 
      // and looks to be an issue with how it is being reported.
      this.newRowModel.columnInfo[columnOptions.visibleIndex] = { isRequired: false, hasPassedRequiredValidation: false };
      if (config.newRowData[property] === null && columnOptions.validationRules) {
        if (columnOptions.validationRules.some(x => x.type === 'required')) {
          throw (`Validator rules of type="required" are not supported. Please implement a custom validator rule for column ${property}`);
        }
        this.newRowModel.columnInfo[columnOptions.visibleIndex].isRequired = true;
        columnOptions.validationRules.filter((rule) => rule.type === 'custom').forEach(rule => {
          const originalCallBack = rule.validationCallback;
          rule.validationCallback = (e) => { // Wrap validation callback so we can bypass as neccessary.
            const validatingRowIndex = this.rowIndexMap[e.data.id];
            if (validatingRowIndex !== this.newRowModel.rowIndex || this.newRowModel.areAllRequiredFieldsValid) {
              return originalCallBack(e); // Return the result of the original callback for existing rows or the current new row which has passed validation.
            }

            if (validatingRowIndex === this.newRowModel.rowIndex) {
              const columnInfo = this.newRowModel.columnInfo[columnOptions.visibleIndex];
              columnInfo.hasPassedRequiredValidation = originalCallBack(e);
              return true; // Always report validation as having passed for a new row to the grid.
            }
          }
        });
      }

      // Sorting with auto add behavior is not reliable as the row gets sorted as soon as we save resulting in the wrong field
      // being in edit mode after the sort. Disabling when configured in this mode.
      if (config.autoAddNewRow) this.dataGrid.instance.columnOption(property, 'allowSorting', false);
    }

    if (data) this.setDataSource(data);

    this.dataGrid.ngOnDestroy = () => this.isAlive = false;
  }

  /**
   * Sets the datasource of the grid. Items will be cloned.
   */
  setDataSource(data: T[]) {
    if (!this.dataGrid || !this.dataGrid.instance) throw ('Not initialized, unable to set datasource');

    this.gridItems = _.cloneDeep(data);
    this.dataGrid.dataSource = this.gridItems;

    if (this.config.autoAddNewRow) {
      this.newRowModel.reset();
      this.addRow();
    }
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
      return;
    }

    // No native way to check for invalid cells. We would need to track this ourselves similar to the new row model but for all rows.
    if (this.dataGrid.instance.getRowElement(this.editingRowIndex) && this.dataGrid.instance.getRowElement(this.editingRowIndex).length === 1 &&
      this.dataGrid.instance.getRowElement(this.editingRowIndex)[0].getElementsByClassName('dx-datagrid-invalid')[0]) {
      return;
    }

    this.gridItems.forEach(item => { delete item['inserted'] });
    const item = this.newRowModel.createNewRowData();
    this.gridItems.push(<any>_.cloneDeep(item));
    this.newRowModel.rowIndex = this.config.newRowPosition === 'top' ? 0 : this.gridItems.length - 1;

    return item.id;
  }

  /**
   * Remove the row matching the specified id from the grid.
   * */
  deleteRow(id: string) {

    const targetIndex = this.rowIndexMap[id];
    if (targetIndex === undefined) return;

    if (this.editingRowIndex !== -1) this.dataGrid.instance.cancelEditData();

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

    // Scroll to the new the new row that is automatically added below when the previous new row row above becomes valid.
    if (this.config.autoAddNewRow && this.config.newRowPosition === 'bottom' && this.newRowModel.key && this.editingRowIndex === this.newRowModel.rowIndex - 1) {
      setTimeout(() => {
        var scrollable = e.component.getScrollable();
        scrollable.scrollTo(scrollable.scrollHeight());
      });
    }

    // Automatically enter edit mode for the first cell of a new row when:
    // a. The row has been automatically inserted at first load.
    // b. The row has been automatically inserted and no other rows exist (occurs when a single new row is deleted).
    // c. The row has been manually inserted.
    if (this.config.autoAddNewRow && this.newRowModel.key && this.editingRowIndex === -1 ||
      this.config.autoAddNewRow && this.newRowModel.key && this.gridItems.length === 1 ||
      !this.config.autoAddNewRow && this.newRowModel.key) {
      this.autoEditNewRow.next();
    }
  }

  private onRowPrepared = (e) => {
    if (e.data && this.rowIndexMap[e.data.id] === -1) return; // Deleted rows still get "prepared", ignore them.

    // This grid function getRowIndexForKey only works when we specify a data store and an associated key for the data source.
    // Something we don't want to do as we are directly manipulating the underlying array. Creating our own map for ease of lookup.
    if (e.data) {
      this.rowIndexMap[e.data.id] = this.gridItems.findIndex(x => x.id === e.data.id);
    }
    if (e.isEditing) {
      this.editingRowIndex = this.gridItems.findIndex(x => x.id === e.data.id);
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
    if (e.key.id === this.newRowModel.key && !this.newRowModel.areAllRequiredFieldsValid) return;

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
      this.rowIndexMap[e.key.id] = -1
      this.newRowModel.rowIndex = this.config.newRowPosition === 'top' ? 0 : this.gridItems.length - 1;
      this.deletedRow.next(e.key);
    }
  }

  private onEditorPreparing = (e) => {
    if (e.parentType === 'dataRow') {
      e.editorOptions.onFocusIn = (args) => {
        this.cellEditing.next({ id: e.row.data.id, rowIndex: e.row.rowIndex, columnIndex: e.index, isEditing: true });
        args.element.querySelector('.dx-texteditor-input').select();
      }
      e.editorOptions.onFocusOut = (args) => {
        this.cellEditing.next({ id: e.row.data.id, rowIndex: e.row.rowIndex, columnIndex: e.index, isEditing: false });
      }
    }
  }

  private onKeyDown = (e) => {
    if (e.event.key === 'Escape' && this.editingRowIndex === this.newRowModel.rowIndex) {
      this.newRowModel.reset();
      this.gridItems.pop();

      if (this.config.autoAddNewRow) this.addRow();
    }
  }

  private focusCell(rowIndex, visbleColumnIndex) {
    const cellForEdit = this.dataGrid.instance.getCellElement(Number(rowIndex), Number(visbleColumnIndex));
    this.dataGrid.instance.focus(cellForEdit);
  }

  private editCell(rowIndex, visbleColumnIndex) {
    this.dataGrid.instance.editCell(Number(rowIndex), Number(visbleColumnIndex));
  }
}

/**
 * Class used to handle internal state for the new row.
 */
class NewRowModel<T extends { id: string }> {
  key: string;
  rowIndex: number = -1;
  defaultData: T;
  hasBeenAutoEdited = false;
  columnInfo: {
    [columnIndex: number]: {
      /**
       * A required field is one that is specified as part of the defaultData with a null value while also having a custom validator defined to implement the required constraint.
       **/
      isRequired: boolean;
      hasPassedRequiredValidation: boolean;
    }
  } = {};

  constructor(defaultData: T) {
    this.reset();
    this.defaultData = defaultData;
  }

  createNewRowData(): T {
    this.reset();

    const item = _.cloneDeep(this.defaultData);
    item.id = Guid.create().toString();
    item['inserted'] = true;

    this.key = item.id;

    return item;
  }

  reset() {
    this.key = undefined;
    this.rowIndex = -1;
    this.hasBeenAutoEdited = false;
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
   * Default is bottom when not specified.
   */
  newRowPosition: 'top' | 'bottom' = 'bottom';

  /**
   * Default data that is to be used for the new row.
   * 
   * Values of null will be inserted as empty.
   */
  newRowData: Omit<T, 'id'>;

  /**
   * Automatically adds a new row to the grid on first load and when a new row passes validation.
   * 
   * Row will be added at the configured position.
   * 
   * Column sorting will be disabled when this option is enabled.
   */
  autoAddNewRow = false;
}