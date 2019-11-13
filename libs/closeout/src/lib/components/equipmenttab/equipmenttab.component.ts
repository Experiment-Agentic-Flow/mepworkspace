import DataSource from 'devextreme/data/data_source';
import { Component, OnInit, Output, EventEmitter, Input, OnDestroy, ViewChild } from '@angular/core';
import { LicenseFacade, CloseoutFacade } from '@hcworkspace/persist';
import { EquipmentPayloadModel, EquipmentViewModel, RateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Input() updatedEquipmentPayload: EquipmentPayloadModel;
  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  //equipmentDataSource: DataSource;
  equipmentAsync = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
   
  alive = true;
  added = false;
  gridRowLength: number;
  gridUpdated = false;
 
  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade) {
  }

  ngOnInit() {
  }

  onRowUpdating(event) {
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      const equipmentUpdatedRecIndex = this.updatedEquipmentPayload.equipmentList.findIndex(x=>x.id === newRecord.id);
      this.updatedEquipmentPayload.equipmentList[equipmentUpdatedRecIndex] = newRecord;
      this.saveEquipment.emit(this.updatedEquipmentPayload);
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

  deleteRow(data) {
    this.dataSourceDeleting(data.row.key);
  }

  dataSourceDeleting(index: number) {
    this.updatedEquipmentPayload.equipmentList[index].delete = true;
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }

  addEquipment() {
    const newEquipment: EquipmentViewModel = {
      id: null,
      equipment: '[Add Rental Equipment]',
      quantity: 0,
      rentalLength: 0,
      rateType: RateType.Hourly,
      rentalRate: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false
    };
    this.updatedEquipmentPayload.equipmentList.push(newEquipment);
    this.saveEquipment.emit(this.updatedEquipmentPayload);
    this.added = true;
   
  }

  //devnote: https://www.devexpress.com/Support/Center/Question/Details/T665541/datagrid-how-to-select-all-text-in-editor
  //https://stackblitz.com/edit/angular-5m1gyj?file=src%2Fapp%2Fapp.component.html
  //** */https://www.devexpress.com/Support/Center/Question/Details/T494474/dxdatagrid-how-to-select-all-text-when-a-cell-is-focused
  onEditorPreparing(e) {
    if (e.dataField !== "rateType" && e.parentType === "dataRow") {

      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onContentReady() {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {//don't do this twice as onContentReady fires mulitple times
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.dataGrid.instance.getCellElement(this.gridRowLength, 'equipment');
          this.dataGrid.instance.focus(cell);
          this.dataGrid.instance.editCell(this.gridRowLength, 'equipment');
        }, 700);
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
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
}