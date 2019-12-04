import { Component, Output, EventEmitter, Input, ViewChild, SimpleChanges } from '@angular/core';
import { LicenseFacade, CloseoutFacade, EquipmentViewModel } from '@hcworkspace/persist';
import { EquipmentPayloadModel, RateType } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take, filter, map, switchMapTo, takeWhile, delay, tap } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent
  {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: EquipmentPayloadModel;
  @Output() save: EventEmitter<EquipmentPayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];

  _localItems: EquipmentViewModel[] = [];
  public get localItems() { return this._localItems; }

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade) { }

  emitPayload() {
    const payload: EquipmentPayloadModel = _.cloneDeep(_.omit(this.payloadModel, ['equipmentList']));
    payload.equipmentList = _.cloneDeep(this._localItems);

    this.save.emit(payload);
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

  onInitNewRow(e) {
    e.data.id = e.data['__KEY__'];
    e.data.quantity = 0,
    e.data.rentalLength = 0,
    e.data.rateType = RateType.Hourly,
    e.data.rentalRate = 0,
    e.data.initialTotal = 0,
    e.data.tax = 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
    e.data.overhead = 0,
    e.data.markup = 0,
    e.data.adjustedTotal = 0,
    e.data.delete = false
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onEditorPreparing(e) {
    if (e.dataField !== "rateType" && e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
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

  onRowInserted = (e) => {
    this._localItems[this._localItems.length - 1] = e.data;
    this.emitPayload();
  }

  onRowValidating = (e) => {
    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  addNewRow() {
    this.dataGrid.instance.addRow();
  }

  deleteRow = (e) => {
    if (e.row.inserted) {
      this.dataGrid.instance.cancelEditData();
    }
    else {
      const targetIndex = this._localItems.findIndex(item => item.id === e.row.key.id);
      this._localItems[targetIndex].delete = true;
      this.emitPayload();
      this._localItems.splice(targetIndex, 1);
    }
  }
}