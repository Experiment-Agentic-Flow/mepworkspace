import { Component, Output, EventEmitter, Input, ViewChild } from '@angular/core';
import { LicenseFacade, CloseoutFacade } from '@hcworkspace/persist';
import { EquipmentPayloadModel, RateType } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take, filter, map, switchMapTo, takeWhile, delay } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;
  _equipmentPayloadModel: EquipmentPayloadModel;
  @Input() 
  set equipmentPayloadModel(value: EquipmentPayloadModel) {
    if(!this._equipmentPayloadModel) {
      this._equipmentPayloadModel = value;
    }
    else if(this._equipmentPayloadModel.equipmentList.some(x=> !x.id) && !value.equipmentList.some(x=> !x.id)) {
      this._equipmentPayloadModel = value;
    }
  }
  get equipmentPayloadModel() {
    return this._equipmentPayloadModel;
  }

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipmentAsync = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];
  isWaitingForInsertsFromServer$: Observable<boolean>;
  hasLocallyAddedRows$: Observable<boolean>;
  
  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade) {
    this.hasLocallyAddedRows$ = timer(0, 100).pipe(
      map(() => this._equipmentPayloadModel.equipmentList.some(x=> !x.id)),
      takeWhile(isLocallyAddedExist => isLocallyAddedExist, true)
    );
    this.isWaitingForInsertsFromServer$ = this.saveEquipment.pipe(
                      filter(value => value.equipmentList.some(x=> !x.id)),
                      switchMapTo(this.hasLocallyAddedRows$)
    );
  }

  onRowUpdating = (e) => {
    if (e.oldData && e.newData) {
      const newRecord = this.consolidateChanges(e.oldData, e.newData);
      const equipmentUpdatedRecIndex = this._equipmentPayloadModel.equipmentList.findIndex(x => x.id === newRecord.id);
      this._equipmentPayloadModel.equipmentList[equipmentUpdatedRecIndex] = newRecord;
      
      this.saveEquipment.emit(this._equipmentPayloadModel);
    }
  }

  consolidateChanges(oldData, newData) {
    for (const property in oldData) {
      if (!newData.hasOwnProperty(property)) {
        newData[property] = oldData[property];
      }
    }
    return newData;
  }

  dataSourceDeleting(key: string) {
    const targetIndex = this._equipmentPayloadModel.equipmentList.findIndex(el => el.id === key);
    this._equipmentPayloadModel.equipmentList[targetIndex].delete = true;
    
    this.saveEquipment.emit(this._equipmentPayloadModel);
    this.equipmentPayloadModel.equipmentList.splice(targetIndex, 1);
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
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

  onRowValidating =(e) => {
    if(!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }

    console.log("validating");
  }

  addEquipment() {
    this.hasLocallyAddedRows$.pipe(
      filter(locallyAddedExists => !locallyAddedExists), 
      delay(100),
      take(1)
    )
    .subscribe(()=> this.dataGrid.instance.addRow());
  }

  onInitNewRow(e) {
    e.data.id = null,
    e.data.quantity = 0,
    e.data.rentalLength = 0,
    e.data.rateType = RateType.Hourly,
    e.data.rentalRate = 0,
    e.data.initialTotal = 0,
    e.data.tax = 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
    e.data.overhead = 0,
    e.data.markup = 0,
    e.data.adjustedTotal =  0,
    e.data.delete = false
  }

  onRowInserted = (e) => {
    this._equipmentPayloadModel.equipmentList[this._equipmentPayloadModel.equipmentList.length - 1] = e.data;
    this.saveEquipment.emit(this._equipmentPayloadModel);
  }

  onEditorPreparing(e) {
    if (e.dataField !== "rateType" && e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  deleteRow = (e) => {
    if(e.row.inserted) {
      this.dataGrid.instance.cancelEditData();
    }
    else {
      this.dataSourceDeleting(e.row.key.id);
    }
  }
}