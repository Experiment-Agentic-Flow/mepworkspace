import { Component, Output, EventEmitter, Input, ViewChild, SimpleChanges } from '@angular/core';
import { LicenseFacade, CloseoutFacade, EquipmentViewModel } from '@hcworkspace/persist';
import { EquipmentPayloadModel, RateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';
// TODO: REFACTOR ALONG WITH GENERAL EXPENSE AND INDIRECT-LABOR
class NewRowModel {
  key: string;
  isValid: boolean;
  hasBeenEdited: boolean;
  currentCellEditIndex: number;

  constructor() { this.reset(); }

  update(key: string) {
    this.reset();
    this.key = key;
  }
  reset() { this.key = null, this.isValid = false, this.hasBeenEdited = false, this.currentCellEditIndex = -1 }
}

@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: EquipmentPayloadModel;
  @Output() save: EventEmitter<EquipmentPayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];
  
  private newRowModel = new NewRowModel();
  private clearInsertedFlag;

  private _localItems: EquipmentViewModel[] = [];
  public get localItems() { return this._localItems; }

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade) { }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(isUkFlag => {
        if (isUkFlag) {
          this.dataGrid.instance.columnOption("tax", "visible", false);
          this.dataGrid.instance.columnOption("overhead", "visible", false);
        }
      });
  }

  ngOnChanges(changes: SimpleChanges) {

    if (!changes.payloadModel) return;
    
    if (changes.payloadModel.firstChange) {
      this._localItems = _.cloneDeep(this.payloadModel.equipmentList);
    }
    /**
     * This has the potential to lose data when working in a multi-user environment, we need to have a strategy in place to handle. 
     * Currently 2 users editing the same list of items will keep overwiting each others changes as we only ever publish our local state.
     * Additionally we could end up with the inconsistent totals, an item is edited by 1 user would be applied to the second users totals 
     * even though they have not made a change to that particular item.
     * */
    else if (this.payloadModel.equipmentList.length === this._localItems.length &&
      this.payloadModel.equipmentList.every(latest => this._localItems.map(existing => existing.id).indexOf(latest.id) >= 0)) {
        
        this.payloadModel.equipmentList.forEach(latest => {
          this._localItems.find(x => x.id == latest.id).adjustedTotal = latest.adjustedTotal;
          this._localItems.find(x => x.id == latest.id).initialTotal = latest.initialTotal;
      });
    }
  }

  addNewRow() {
    if(this.newRowModel.key && !this.newRowModel.isValid) { return };

    const newItem = {
      id: Guid.create().toString(),
      equipment: null,
      quantity: 0,
      rentalLength:0,
      rateType:RateType.Hourly,
      rentalRate: 0,
      initialTotal: 0,
      tax:0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead:0,
      markup:0,
      adjustedTotal: 0,
      delete:false,
      isInserted: true
    };

    this._localItems.forEach(i => { delete i['isInserted']});
    this.newRowModel.update(newItem.id);
    this._localItems.push(<any>newItem);
  }

  onOptionChanged = (e) => {
    
    // Maintain inserted as the primary sort so that a newly added row always appear at the top.
    if (e.fullName.indexOf(".sortOrder") > 1) {
      this.dataGrid.instance.columnOption("isInserted", { sortOrder: "desc", sortIndex: 0 });
    }
  }

  /**
   * Fires continuously as cells are rendered in the grid i.e cell visible, cell edit.
   * */
  onCellPrepared = (e) => {
    // Put the first cell into edit mode for an "inserted" row when:
    // a. It is being inserted for the first time, i.e add button just clicked clicked.
    // b. It has already been put into edit mode but it is currently invalid and the user has clicked off it.
    if((e.columnIndex == 0 && e.data && e.data.isInserted && this.newRowModel.key) 
      && (!this.newRowModel.hasBeenEdited || !this.newRowModel.isValid) 
      && !e.isEditing) {
        const cellForEdit = this.dataGrid.instance.getCellElement(e.rowIndex, 0);
        this.dataGrid.instance.focus(cellForEdit);
        this.dataGrid.instance.editCell(e.rowIndex, 0);
        //cellForEdit.scrollIntoView(true);
    }
  }

  /**
   * Fires on every cell change regardless of if cell content was modified.
   * We have to use custom validation for the first column otherwise we would have no control 
   * on bypasing the validation for a row that is inserted via the datasource which by default is not in a valid state.
   * */
  validateDescription = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    
    if(e.data && e.data.isInserted) { 
      if(!this.newRowModel.hasBeenEdited) { // We don't want to validate if the row has not yet been edited by the user. i.e it has just been added and put into edit mode.
        return true; 
      }
      this.newRowModel.isValid = isValid
    }

    return isValid;
  }

  /**
   * Fires on on every cell change where the cell value was modified except for where a column specifies a custom validator
   * i.e the description column.
   * */
  onRowValidating = (e) => {
    if(e.data && e.data.isInserted) {
      this.newRowModel.isValid = e.isValid
    }
    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  /**
   * Fires on on every cell change when the row validation is succesfull.
   * */
  onRowUpdating = (e) => {
    if (e.oldData && e.newData) {
      const update = { ...e.oldData };

      for (const property in e.newData) {
        update[property] = e.newData[property]
      }

      const updateIndex = this._localItems.findIndex(x => x.id === update.id);
      this._localItems[updateIndex] = update;
      this.emitPayload();
    }
  }

  /**
   * Fires when a cell is going into edit mode.
   * */
  onEditorPreparing = (e) => {
    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        if(e.row.data.isInserted) {
          this.newRowModel.currentCellEditIndex = e.index;
        }
        if(e.dataField !== "rateType") {
          args.element.querySelector('.dx-texteditor-input').select();
        }
      }
      e.editorOptions.onFocusOut = (args) => {
        if(e.row.data.isInserted) {
          this.newRowModel.currentCellEditIndex = -1;
          this.newRowModel.hasBeenEdited = true;
        }
      }
    }
  }
  
  onKeyPress = (e) => {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onKeyDown = (e) => {
    if(e.event.key === 'Escape' && this.newRowModel.key) {
      this.removeInsertedRow();
    }
  }

  deleteRow = (e) => {
    if (e.data && e.data.isInserted) {
      this.removeInsertedRow();
    }
    else {
      const targetIndex = this._localItems.findIndex(item => item.id === e.row.key.id);
      this._localItems[targetIndex].delete = true;
      this.emitPayload();
      this._localItems.splice(targetIndex, 1);
    }
  }

  /**
   * This event gets fired a lot as the user interacts with the grid. It is not ideal but we need a marker for when an inserted row
   * is no longer being edited and therefore should be marked as such. A row focus event would have really of helped here.
   * When focus is lost we can queue a check to see if focus remains off the inserted row by checking the value of the cellEditIndex, 
   * which is updated everytime a cell goes into edit. If the user is still editing after the elapsed period then we ignore 
   * otherwise we can remove the "inserted" status.
  **/
  gridFocusLost = ()=> {
    // Only check for the "inserted" row when we know there is one to check and it is valid. 
    // If there was a previous check queued cancel it and start again.
    if(this.newRowModel.hasBeenEdited && this.newRowModel.isValid) {
      clearTimeout(this.clearInsertedFlag);
      this.clearInsertedFlag = setTimeout(() => {
        if(this.newRowModel.currentCellEditIndex == -1) {
            this._localItems.forEach(i => { delete i['isInserted']});
            this.newRowModel.reset();
            this.dataGrid.instance.refresh();
        }
      }, 1000);
    }
  }

  private removeInsertedRow() {
    this.newRowModel.reset();
    this.localItems.pop();
  }

  private emitPayload() {
    const payload: EquipmentPayloadModel = _.cloneDeep(_.omit(this.payloadModel, ['equipmentList']));
    payload.equipmentList = _.cloneDeep(this._localItems);
    this.save.emit(payload);
  }
}