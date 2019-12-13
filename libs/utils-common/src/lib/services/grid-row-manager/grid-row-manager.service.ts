import { DxDataGridComponent } from "devextreme-angular";
import { Observable, timer, of, ReplaySubject, interval } from "rxjs";
import * as _ from 'lodash';
import { tap, filter, map, switchMap, mapTo, throttleTime, takeWhile } from "rxjs/operators";
import { Injectable, OnDestroy } from "@angular/core";

class NewRowModel {
  constructor() {
    this.reset();
  }
  key: string;
  isValid: boolean;
  isEditing: boolean;
  hasBeenEdited: boolean;

  update(key: string) {
    this.reset();
    this.key = key;
  }
  reset() { this.key = null, this.isValid = false, this.isEditing = false, this.hasBeenEdited = false }
}
@Injectable() // Purposely not providing at root level, this service is not intended to be used as a singleton.
export class GridRowManagerService<T extends { id: string}>  {
  
  private isAlive = true;
  private gridItems: T[] = [];
  private newRowModel = new NewRowModel();
  private cellEditIndex$ = new ReplaySubject();
  private updateSubject = new ReplaySubject<T>(1);
  private deleteSubject = new ReplaySubject<T>(1);

  dataGrid: DxDataGridComponent;
  
  /**
   * Emits row data that has been modified and is valid.
   * 
   * New row data will not be emitted until valid.
   * */
  rowUpdated$ = new Observable<T>();
  rowDeleted$ = new Observable<T>();
  newRowPosition: "top" | "bottom";
  
  constructor() {
    this.rowDeleted$ = this.deleteSubject.asObservable().pipe(
      map((item) => _.cloneDeep(item))
    );

    this.rowUpdated$ = this.updateSubject.asObservable().pipe(
      map((item) => _.cloneDeep(item))
    );
    
    // Wait for short period after no longer editing to make sure the user hasn't gone back into edit mode before removing the "inserted" flag
    // i.e the user is tabbing between cells or quickly clicking between them. 
    this.cellEditIndex$.pipe(
      takeWhile(() => this.isAlive),
      throttleTime(30), // Filter out phantom cell editing event that incorrectly reports cell as editing. Normal grid cell focus events take at least 100ms. 
      switchMap(editingIndex => editingIndex === -1 ? timer(1000).pipe(mapTo(true)) : of(false)),
      filter(finishedEdit => finishedEdit && this.newRowModel.isValid)
    )
    .subscribe(()=> {
      this.gridItems.forEach(i => delete i['inserted']);
      this.newRowModel.reset();
      this.dataGrid.instance.refresh();
    });
  }

  initialize(dataGrid: DxDataGridComponent, dataSource: T[] = []) {
    if(!dataGrid || !dataGrid.instance) {
      throw('Grid instance not defined. Check grid has been initalised'); 
    }

    this.dataGrid = dataGrid;

    // Hook up necessary events, we may need to wrap these instead at a later date.
    this.dataGrid.instance.on('rowValidating', this.onRowValidating);
    this.dataGrid.instance.on('rowUpdating', this.onRowUpdating);
    this.dataGrid.instance.on('editorPreparing', this.onEditorPreparing); 
    this.dataGrid.instance.on('keyDown', this.onKeyDown);
    this.dataGrid.instance.on('optionChanged', this.onOptionChanged);
    this.dataGrid.instance.on('cellPrepared', this.onCellPrepared);

    // Add column for sorting inserted column at the specified position
    this.dataGrid.instance.addColumn({ dataField: 'inserted', sortOrder: this.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0, visible: false });

    // Get validators of the first visible column so we can ignore them during a row insert.
    // NOTE: We can only intercept "custom" validator rules that define a callback.
    
    if(this.dataGrid.instance.columnOption(0).validationRules) {
      if(!this.dataGrid.instance.columnOption(0).validationRules.every(x=> x.type === 'custom')) {
        throw('Only validator rules of type="custom" are supported');
      }
      
      this.dataGrid.instance.columnOption(0).validationRules.forEach(rule => {
        // Wrap the original validationCallback so we can bypass it as required.
        const originalCallBack = rule.validationCallback;
        rule.validationCallback = (e) => {
          return this.newRowModel.hasBeenEdited ? originalCallBack(e) : true;
         }
      });
    }

    // This should stop the grids built in spinner from showing, however it doesn't work when declared here.
    // It appears that if the grid has been initalised and this option which seems to be true by default 
    // then it remains true and is never re-evaluated.
    // Setting the equivalent markup will work but means it has to be done on a per grid basis.
    //this.dataGrid.loadPanel.enabled = false;

    this.setDataSource(dataSource);

    this.dataGrid.ngOnDestroy = ()=> this.isAlive = false;
  }

  /**
   * Sets the datasource of the grid.
   * 
   * The specified items will be cloned.
   * */
  setDataSource(data: T[]) {
    
    if(!this.dataGrid || !this.dataGrid.instance) throw('Not initialised, unable to set datasource');

    this.gridItems = _.cloneDeep(data);
    this.dataGrid.dataSource = this.gridItems;
  }

  /**
   * Calls the specified update function passing any item that matches the id.
   * 
   * If the item is not found the update function will not be called.
   * */
  applyHotUpdate(id: string, update: (item: T) => T) {
    const localItem = this.gridItems.find(x => x.id === id);
    if(!localItem) return false;

    const updatedItem = update(_.cloneDeep(localItem));

    for (const property in updatedItem) {
      if(localItem[property] !== updatedItem[property]){
        localItem[property] = updatedItem[property]
      }
    }

    return true;
  }

  /**
   * Adds a new row to the grid 
   * 
   * The position of new row depends on what has been configured.
   * */
  addRow(item: any) {
    if(this.newRowModel.key && !this.newRowModel.isValid) { return false};

    this.gridItems.forEach(item => { delete item['inserted']});
    
    item.inserted = true;
    this.newRowModel.update(item.id);
    this.gridItems.push(<any>_.cloneDeep(item));

    return true;
  }

  /**
   * Removes the item matching the specified id from the grid.
   * */
  deleteRow(id: string) {
    const itemForDeletion = this.gridItems.find(item => item.id === id);

    if(!itemForDeletion) return false;

    if(itemForDeletion['inserted']) {
      this.removeNewRow();
    }
    else {
      const targetIndex = this.gridItems.findIndex(item => item.id === id);
      const deletedItem = this.gridItems.splice(targetIndex,1)[0];
      
      this.deleteSubject.next(deletedItem);
    }

    return true;
  }

  private onOptionChanged = (e) => {
    
    // Maintain "inserted" as the primary sort so that a newly added row always appear at the required position.
    if (e.fullName.indexOf(".sortOrder") > 1) {
      this.dataGrid.instance.columnOption("inserted", { sortOrder: this.newRowPosition === 'top' ? 'asc' : 'desc', sortIndex: 0 });
    }
  }

  private onCellPrepared = (e) => {

    if(e.isEditing) return; 

    // Put the first cell of an inserted item into edit mode when:
    // a. The inserted row is being rendered for the first time, i.e add button has just been clicked.
    // b. The inserted row has already been rendered but the cell value is invalid and the user has clicked off it.
    if((e.columnIndex == 0 && e.data && e.data.inserted && this.newRowModel.key) 
      && (!this.newRowModel.hasBeenEdited || !this.newRowModel.isValid)) {
        const cellForEdit = this.dataGrid.instance.getCellElement(e.rowIndex, 0);
        this.dataGrid.instance.focus(cellForEdit);
        this.dataGrid.instance.editCell(e.rowIndex, 0);
    }
  }

  /**
   * Fires on on every cell change where the value was modified except for where the column specifies a custom validator
   * 
   * */
  private onRowValidating = (e) => {
    if(e.key && e.key.inserted) {
      this.newRowModel.isValid = e.isValid;
    }

    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  /**
   * Fires on on every cell change if validation was succesfull.
   * 
   * */
  private onRowUpdating = (e) => {
    const updateIndex = this.gridItems.findIndex(x => x.id === e.key.id);

    if (e.oldData && e.newData) {
      for (const property in e.newData) {
        this.gridItems[updateIndex][property] = e.newData[property]
      }
      this.updateSubject.next(this.gridItems[updateIndex]);
    }
  }

  private onEditorPreparing = (e) => {

    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
        if(e.row.data.inserted) {
          this.cellEditIndex$.next(e.index);
        }
      }
      e.editorOptions.onFocusOut = (args) => {
        if(e.row.data.inserted) {
          this.cellEditIndex$.next(-1);
          this.newRowModel.hasBeenEdited = true;
        }
      }
    }
  }

  private onKeyDown = (e) => {
    if(e.event.key === 'Escape' && this.newRowModel.key) {
      this.removeNewRow();
    }
  }

  private removeNewRow() {
    this.newRowModel.reset();
    this.gridItems.pop();
  }
}