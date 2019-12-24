import { DxDataGridComponent } from 'devextreme-angular';
import { Observable, timer, of, ReplaySubject } from 'rxjs';
import * as _ from 'lodash';
import { filter, map, switchMap, mapTo, takeWhile, take, tap, delay, throttleTime } from 'rxjs/operators';
import { Injectable, OnDestroy } from '@angular/core';
import { Guid } from 'guid-typescript';

@Injectable() // Purposely not providing at root level, this service is not intended to be used as a singleton.
export class GridRowManagerService<T extends { id: string }> {
  private isAlive = true;
  private gridItems: T[] = [];
  private newRowModel: NewRowModel<T>;
  private cellEditSubject = new ReplaySubject<{ id: string, rowIndex: number, columnIndex: number, isEditing: boolean }>(1);
  private updateSubject = new ReplaySubject<T>(1);
  private deleteSubject = new ReplaySubject<T>(1);
  private config: NewRowConfig<T>;
  private _dataGrid: DxDataGridComponent;
  private currentEditingRowIndex = -1;
  private rowIndexMap: { [itemId: string]: number } = {};

  /**
   * Emits row data that has been modified and is valid.
   * 
   * New row will not be emitted until all fields are valid.
   */
  rowUpdated$ = new Observable<T>();
  rowDeleted$ = new Observable<T>();
  get dataGrid() { return this._dataGrid }

  constructor() {
    this.rowDeleted$ = this.deleteSubject.asObservable().pipe(
      takeWhile(() => this.isAlive),
      map((item) => _.cloneDeep(item)),
    );
    this.rowUpdated$ = this.updateSubject.asObservable().pipe(
      takeWhile(() => this.isAlive),
      map((item) => _.cloneDeep(item))
    );

    // Observable that emits everytime a cell of a new row is edited.
    const newRowCellEdit$ = this.cellEditSubject.pipe(
      takeWhile(() => this.isAlive),
      filter((cellEdit) => cellEdit.rowIndex === this.newRowModel.rowIndex)
    );

    // Keep track when cell has been put into edit mode. Using editor close as the marker as we get phantom editor opened events.
    newRowCellEdit$.pipe(
      filter((cellEdit) => !cellEdit.isEditing && !this.newRowModel.columnInfo[cellEdit.columnIndex].hasEnteredEditMode),
      map((cellEdit) => cellEdit.columnIndex)
    )
      .subscribe((columnIndex) => {
        this.newRowModel.columnInfo[columnIndex].hasEnteredEditMode = true;
      });


    // Identify when a newly added row has finished editing. As we don't have a specific action for this we are assuming
    // that if the user stops editing and does not edit again within 1 second that they are finished. This will then remove
    // the "inserted" flag so that the row sorts as per existing items in the grid.
    newRowCellEdit$.pipe(
      switchMap(cellEdit => !cellEdit.isEditing ? timer(1000).pipe(take(1), mapTo(true)) : of(false)),
      filter(finishedEdit => finishedEdit && this.newRowModel.areAllRequiredFieldsValid)
    )
      .subscribe(() => {
        this.currentEditingRowIndex = -1;
        this.gridItems.forEach(i => delete i['inserted']);
        this.dataGrid.instance.refresh(); // neccessary to re-apply sorting.
      });

    // Automatically insert a new row once the current new row has been emitted.
    this.updateSubject.pipe(
      takeWhile(() => this.isAlive),
      filter(updated => this.config.autoAddNewRow && updated.id === this.newRowModel.key)
    )
      .subscribe(() => this.addRow());
  }

  initialize(dataGrid: DxDataGridComponent, config: NewRowConfig<T>, data: T[] = null) {
    if (!dataGrid || !dataGrid.instance) {
      throw ('Grid instance not defined. Check grid has been initalised');
    }

    this._dataGrid = dataGrid;
    this.config = <NewRowConfig<T>>config;

    // Hook up necessary events, we may need to wrap these instead at a later date.
    this.dataGrid.instance.on('rowValidating', this.onRowValidating);
    this.dataGrid.instance.on('rowUpdating', this.onRowUpdating);
    this.dataGrid.instance.on('editorPreparing', this.onEditorPreparing);
    this.dataGrid.instance.on('keyDown', this.onKeyDown);
    this.dataGrid.instance.on('optionChanged', this.onOptionChanged);
    this.dataGrid.instance.on('contentReady', this.onContentReady);
    this.dataGrid.instance.on('rowPrepared', this.onRowPrepared);
    this.dataGrid.instance.on('focusedCellChanged', this.onFocusedCellChanged);

    // Add "inserted" column for sorting the new row at the specified position
    this.dataGrid.instance.addColumn({ dataField: 'inserted', sortOrder: config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0, visible: false });

    this.newRowModel = new NewRowModel(_.cloneDeep(config.newRowData));

    for (const property in config.newRowData) {
      const columnOptions = this.dataGrid.instance.columnOption(property);
      if (!columnOptions || columnOptions.dataField === 'id') continue;

      this.newRowModel.columnInfo[columnOptions.visibleIndex] = { hasEnteredEditMode: false, isRequired: false, hasPassedRequiredValidation: false };

      if (config.newRowData[property] === null && columnOptions.validationRules) {
        if (columnOptions.validationRules.some(x => x.type === 'required')) {
          throw (`Validator rules of type="required" are not supported. Please implement a custom validator rule for column ${property}`);
        }

        this.newRowModel.columnInfo[columnOptions.visibleIndex].isRequired = true;

        columnOptions.validationRules.filter((rule) => rule.type === 'custom').forEach(rule => {
          const originalCallBack = rule.validationCallback;
          rule.validationCallback = (e) => {
            const validatingRowIndex = this.rowIndexMap[e.data.id];
            // A new row that has passed validation should always call the original validation callback in subsequent validation attempts.
            if (validatingRowIndex !== this.newRowModel.rowIndex || this.newRowModel.areAllRequiredFieldsValid) {
              return originalCallBack(e);
            }
            else {
              const columnInfo = this.newRowModel.columnInfo[columnOptions.visibleIndex];
              columnInfo.hasPassedRequiredValidation = originalCallBack(e);
              return true;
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

    if (!this.dataGrid || !this.dataGrid.instance) throw ('Not initialised, unable to set datasource');

    this.gridItems = _.cloneDeep(data);
    this.dataGrid.dataSource = this.gridItems;

    if (this.config.autoAddNewRow) this.addRow();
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
   * Adds a new row to the grid 
   * 
   * The position of new row depends on what has been configured.
   */
  addRow() {
    if (this.newRowModel.key && !this.newRowModel.areAllRequiredFieldsValid) {
      this.editCell(this.newRowModel.rowIndex, 0);
      return undefined
    };

    this.gridItems.forEach(item => { delete item['inserted'] });
    const item = this.newRowModel.createNewRowItem();
    this.gridItems.push(<any>_.cloneDeep(item));

    this.newRowModel.rowIndex = this.config.newRowPosition === 'top' ? 0 : this.gridItems.length - 1;

    return item.id;
  }

  /**
   * Removes the item matching the specified id from the grid.
   * */
  deleteRow(id: string) {
    const itemForDeletion = this.gridItems.find(item => item.id === id);

    if (!itemForDeletion) return false;

    if (itemForDeletion['inserted']) {
      this.removeNewRow();
    }
    else {
      const targetIndex = this.gridItems.findIndex(item => item.id === id);
      const deletedItem = this.gridItems.splice(targetIndex, 1)[0];

      this.deleteSubject.next(deletedItem);
    }

    return true;
  }

  private onOptionChanged = (e) => {
    // Maintain "inserted" as the primary sort so that a newly added row always appear at the required position.
    if (e.fullName.indexOf('.sortOrder') > 1) {
      this.dataGrid.instance.columnOption('inserted', { sortOrder: this.config.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0 });
    }
  }

  private onContentReady = (e) => {

    // Scroll to the new the new row that is automatically added below when the previous new row row above becomes valid.
    if (this.config.autoAddNewRow && this.config.newRowPosition === 'bottom' && this.newRowModel.key && this.currentEditingRowIndex === this.newRowModel.rowIndex - 1) {
      setTimeout(() => {
        var scrollable = e.component.getScrollable();
        scrollable.scrollTo(scrollable.scrollHeight());
      });
    }

    // Enter edit mode for the first cell of a new row when:
    // a. The row has been automatically inserted at first load.
    // b. The row has been automatically inserted and no other rows exist.
    // c. The row has been manually inserted.
    if (this.config.autoAddNewRow && this.newRowModel.key && this.currentEditingRowIndex === -1 ||
      this.config.autoAddNewRow && this.newRowModel.key && this.gridItems.length === 1 ||
      !this.config.autoAddNewRow && this.newRowModel.key) {

      const firstColumnIndex = Math.min(...Object.keys(this.newRowModel.columnInfo).map(x => Number(x)));
      if (!this.newRowModel.columnInfo[firstColumnIndex].hasEnteredEditMode) {
        // Column index is key'd from the visible index which can be 1 or 0 depending on hidden columns which
        // is inconsistent and looks to be a bug with how it is reported. We always want to edit using index 0 i.e the first column.
        this.editCell(this.newRowModel.rowIndex, 0); 
      }
    }
  }

  private onRowPrepared = (e) => {
    // This grid function getRowIndexForKey only works when we specify a data store and an associated key for the data source 
    // something we dont want to do as we are directly manipulating the underlying array. Creating our own map for easy lookup.
    if (e.data) {
      this.rowIndexMap[e.data.id] = e.rowIndex;
    }
    if (e.isEditing) {
      this.currentEditingRowIndex = e.rowIndex;
    }
  }

  private onFocusedCellChanged = (e) => {
    if (e.rowIndex === this.newRowModel.rowIndex && e.columnIndex === 0) {
      this.editCell(e.rowIndex, e.columnIndex);
    }
  }

  /**
   * Fires on on every cell change where the value was modified except for where the column specifies a custom validator.
  */
  private onRowValidating = (e) => {
    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  /**
   * Fires on on every cell change if validation was succesfull.
   * Note: This event will always fire for a new row that is being edited regardless of if "required" validations have failed as we purposely bypass them.
   */
  private onRowUpdating = (e) => {
    // Don't save if this is a new row and all the required fields have not been filled.
    // When in manual add mode we could have a race condition between the new row becoming valid and the user manually adding another new row. 
    // The model could be re-initalised (resulting in isValid flags being reset) at the same time this event fires and the save being lost.
    // A safer approach would be to check when adding the row if all fields are valid and if so wait for the expected update to finish before adding a new.
    if (!this.newRowModel.areAllRequiredFieldsValid) return;

    const updateIndex = this.gridItems.findIndex(x => x.id === e.key.id);

    if (e.oldData && e.newData) {
      for (const property in e.newData) {
        this.gridItems[updateIndex][property] = e.newData[property]
      }
      this.updateSubject.next(this.gridItems[updateIndex]);
    }
  }

  private onEditorPreparing = (e) => {
    if (e.parentType === 'dataRow') {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
        this.cellEditSubject.next({ id: e.row.data.id, rowIndex: e.row.rowIndex, columnIndex: e.index, isEditing: true });
      }
      e.editorOptions.onFocusOut = (args) => {
        this.cellEditSubject.next({ id: e.row.data.id, rowIndex: e.row.rowIndex, columnIndex: e.index, isEditing: false });
      }
    }
  }

  private onKeyDown = (e) => {
    if (e.event.key === 'Escape' && this.newRowModel.key) {
      this.removeNewRow();
    }
  }

  private removeNewRow() {
    this.newRowModel.reset();
    this.gridItems.pop();

    if (this.config.autoAddNewRow) {
      this.addRow();
    }
  }

  private editCell(rowIndex, cellIndex) {
    rowIndex = Number(rowIndex);
    cellIndex = Number(cellIndex);
    const cellForEdit = this.dataGrid.instance.getCellElement(rowIndex, cellIndex);
    this.dataGrid.instance.focus(cellForEdit);
    this.dataGrid.instance.editCell(rowIndex, cellIndex);
  }
}

/**
 * Class used to handle internal state for the new row.
 */
class NewRowModel<T extends { id: string }> {

  key: string;
  rowIndex: number = -1;
  defaultData: T;
  columnInfo: {
    [columnIndex: number]: {
      hasEnteredEditMode: boolean,
      isRequired: boolean;
      hasPassedRequiredValidation: boolean;
    }
  } = {};

  constructor(defaultData: T) {
    this.reset();
    this.defaultData = defaultData;
  }

  createNewRowItem(): T {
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
    for (const columnIndex in this.columnInfo) {
      this.columnInfo[columnIndex].hasEnteredEditMode = false;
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
   * The position the new row will appear in the grid
   */
  newRowPosition: 'top' | 'bottom' = 'top'

  /**
   * Default data that is to be used for the new row.
   * 
   * Values of null will be inserted as empty.
   */
  newRowData: Omit<T, 'id'>

  /**
   * Automatically adds a new row to the grid on first load and when a new row passes validation.
   * 
   * Row will be added at the configured position
   * 
   * Column sorting will be disabled when this option is enabled.
   */
  autoAddNewRow = false;
}