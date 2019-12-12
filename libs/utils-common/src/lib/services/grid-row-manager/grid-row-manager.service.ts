import { DxDataGridComponent } from "devextreme-angular";
import { Observable, timer, of, ReplaySubject } from "rxjs";
import * as _ from 'lodash';
import { tap, filter, map, switchMap, mapTo, throttleTime } from "rxjs/operators";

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
export class GridRowManagerService<T extends { id: string}>  {
  private items: T[] = [];
  private newRowModel = new NewRowModel();
  private currentCellEditIndex$ = new ReplaySubject();
  
  /**
   * Emits row data that has been modified and is valid.
   * 
   * New row data will not be emitted until valid.
   * */
  private updateSubject = new ReplaySubject<T>(1);
  rowUpdated$ = new Observable<T>();

  private deleteSubject = new ReplaySubject<T>(1);
  rowDeleted$ = new Observable<T>();

  newRowPosition: "top" | "bottom";
  items$: Observable<T[]>;
  dataGrid: DxDataGridComponent
  
  constructor() {
    
    this.rowDeleted$ = this.deleteSubject.asObservable().pipe(
      map((items) => _.cloneDeep(items))
    );

    this.rowUpdated$ = this.updateSubject.asObservable().pipe(
      map((items) => _.cloneDeep(items))
    );
    
    // Wait for short period after no longer editing to make sure the user hasn't gone back into edit mode before removing the "inserted" flag
    // i.e the user is tabbing between cells or quickly clicking between them. 
    this.currentCellEditIndex$.pipe(
      throttleTime(30), // Filter out phantom cell editing event that incorrectly reports cell as editing. Normal grid cell focus events take at least 100ms. 
      switchMap(editingIndex => editingIndex === -1 ? timer(1000).pipe(mapTo(true)) : of(false)),
      filter(finishedEdit => finishedEdit && this.newRowModel.isValid)
    )
    .subscribe(()=> { // No need to unsubscribe as the service is transient.
      this.items.forEach(i => delete i['inserted']);
      this.newRowModel.reset();
      this.dataGrid.instance.refresh();
    });
  }

  /**
   * Configures the grid instance so that new rows can be added at the configured position
   * */
  initialise(dataGrid: DxDataGridComponent) {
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
      if(this.dataGrid.instance.columnOption(0).validationRules.some(x=> x.type !== 'custom')) {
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
  }

  /**
   * Sets the datasource of the grid.
   * 
   * Specified items will be cloned.
   * */
  setDataSource(data: T[]) {
    
    if(!this.dataGrid || !this.dataGrid.instance) throw('Not initialised, unable to set datasource');

    this.items = _.cloneDeep(data);
    this.dataGrid.dataSource = this.items;
  }

  /**
   * Calls the specified update function passing the item that matches the id.
   * 
   * If the item is not found the update function will not be called.
   * */
  applyHotUpdate(id: string, update: (item: T) => T) {
    const localItem = this.items.find(x => x.id === id);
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
   * Adds a new row to the grid.
   * 
   * The position of new row depends on what has been configured.
   * */
  addRow(item: any) {
    if(this.newRowModel.key && !this.newRowModel.isValid) { return false};

    this.items.forEach(i => { delete i['inserted']});
    // should own setting of id??? or check it has been set?
    item.inserted = true;
    this.newRowModel.update(item.id);
    this.items.push(<any>item);

    return true;
  }

  /**
   * Removes the item matching the specified id from the grid.
   * */
  deleteRow(id: string) {
    const itemForDeletion = this.items.find(item => item.id === id);

    if(!itemForDeletion) return false;

    if(itemForDeletion['inserted']) {
      this.removeNewRow();
    }
    else {
      const targetIndex = this.items.findIndex(item => item.id === id);
      const deletedItem = this.items.splice(targetIndex,1)[0];
      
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
      this.newRowModel.isValid = e.isValid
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
    const updateIndex = this.items.findIndex(x => x.id === e.key.id);

    if (e.oldData && e.newData) {
      for (const property in e.newData) {
        this.items[updateIndex][property] = e.newData[property]
      }
      this.updateSubject.next(this.items[updateIndex]);
    }
  }

  private onEditorPreparing = (e) => {
    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
        if(e.row.data.inserted) {
          this.currentCellEditIndex$.next(e.index);
        }
      }
      e.editorOptions.onFocusOut = (args) => {
        if(e.row.data.inserted) {
          this.currentCellEditIndex$.next(-1);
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
    this.items.pop();
  }
}