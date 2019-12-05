import { Component, Output, EventEmitter, Input, ViewChild, SimpleChanges } from '@angular/core';
import { LicenseFacade, CloseoutFacade, EquipmentViewModel } from '@hcworkspace/persist';
import { EquipmentPayloadModel, RateType } from '@hcworkspace/persist';
import { Observable, timer, BehaviorSubject, of } from 'rxjs';
import { take, filter, map, switchMapTo, takeWhile, delay, tap, race, switchMap, mapTo } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';
class NewRowModel {
  constructor() {
    this.reset();
  }
  key: string;
  isValid: boolean;
  hasBeenEdited: boolean;
  cellEditIndex: number;

  update(key: string) {
    this.reset();
    this.key = key;
  }
  reset() { this.key = null, this.isValid = false, this.hasBeenEdited = false, this.cellEditIndex = -1 }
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
  newRowModel = new NewRowModel();
  clearInsertedFlag;

  _localItems: EquipmentViewModel[] = [];
  public get localItems() { return this._localItems; }

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade) { 
  }

  gridFocusLost = ()=> {
    
    // Need a trigger point for marking the inserted row as no longer being inserted or else the sort for insert will be off.
    // This event fires a lot, we only want to queue a single action to remove the flag when an inserted row has been added and is in a valid state.
    // When executing the removal of the flag we need to check if the new row is still being edited, if it is we leave it.
    if(this.newRowModel.hasBeenEdited && this.newRowModel.isValid) {
      clearTimeout(this.clearInsertedFlag);
      this.clearInsertedFlag = setTimeout(() => {
        if(this.newRowModel.cellEditIndex == -1) {
            this._localItems.forEach(i => { delete i['isInserted']});
            this.newRowModel.reset();
            this.dataGrid.instance.refresh();
        }
      }, 1000);
    }
  }

  emitPayload() {
    const payload: EquipmentPayloadModel = _.cloneDeep(_.omit(this.payloadModel, ['equipmentList']));
    payload.equipmentList = _.cloneDeep(this._localItems);
    this.save.emit(payload);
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
      this.dataGrid.instance.columnOption("isInserted", {
        sortOrder: "asc",
        sortIndex: 0
      });
    }
  }

  onCellPrepared = (e) => {
    
    // When rendering an "inserted" row put the first cell into edit mode under the following conditions:
    // a. The new row is being rendered for the first time, i.e add button clicked.
    // b. The row has been inserted already but it is invalid, in which case we re-apply edit to force validation so that invalid values must be corrected.
    if((e.columnIndex == 0 && e.data && e.data.isInserted) && (!this.newRowModel.hasBeenEdited || !this.newRowModel.isValid)) {
      const cellForEdit = this.dataGrid.instance.getCellElement(e.rowIndex, 0);
      this.dataGrid.instance.focus(cellForEdit);
      this.dataGrid.instance.editCell(e.rowIndex, 0);
    }
  }

  onRowValidating = (e) => {
    
    if(e.data && e.data.isInserted) {
      this.newRowModel.isValid = e.isValid
    }

    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  /**
   * We have to use custom validation for the first column otherwise we would have no control 
   * on bypasing the validation for a newly inserted row which by default is not in a valid state.
   * */
  validateDescription = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    
    if(e.data && e.data.isInserted) {
      if(!this.newRowModel.hasBeenEdited) { return true; }
      this.newRowModel.isValid = isValid
    }

    return isValid;
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onEditorPrepared = (e) => {

  }

  onEditorPreparing = (e) => {
    if (e.parentType === "dataRow") {
      
      e.editorOptions.onFocusIn = (args) => {
        if(e.row.data.isInserted) {
          this.newRowModel.cellEditIndex = e.index;
        }
        if(e.dataField !== "rateType") {
          args.element.querySelector('.dx-texteditor-input').select();
        }
      }
      e.editorOptions.onFocusOut = (args) => {
        if(e.row.data.isInserted) {
          this.newRowModel.cellEditIndex = -1;
          this.newRowModel.hasBeenEdited = true;
        }
      }
    }
  }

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

  deleteRow = (e) => {
    if (e.data && e.data.isInserted) {
      this.removeInserted();
    }
    else {
      const targetIndex = this._localItems.findIndex(item => item.id === e.row.key.id);
      this._localItems[targetIndex].delete = true;
      this.emitPayload();
      this._localItems.splice(targetIndex, 1);
    }
  }
  
  onKeyDown = (e) => {
    if(e.event.key === 'Escape' && this.newRowModel && this.newRowModel.cellEditIndex >= 0) {
      this.removeInserted();
    }
  }

  removeInserted() {
    this.newRowModel.reset();
    this.localItems.pop();
  }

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

  ngOnChanges(changes: any) {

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
}