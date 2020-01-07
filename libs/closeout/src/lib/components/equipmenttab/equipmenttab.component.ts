import { Component, OnInit, Output, EventEmitter, Input, OnDestroy, ViewChild } from '@angular/core';
import { LicenseFacade, CloseoutFacade } from '@hcworkspace/persist';
import { EquipmentPayloadModel, EquipmentViewModel, RateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;


  public _equipmentPayloadModel: EquipmentPayloadModel;

  @Input() set equipmentPayloadModel(value: EquipmentPayloadModel) {
    //devnote: if we don't do if/else logic here, the else condition would run continually
    //as proven by clicking anywhere in the page will cause the for loop to get hit w/o the if/else
    //because of the required if block/we handle the add with a push and a delete with a splice
    //per if block won't be hit on add/delete row
    if (!this._equipmentPayloadModel || this._equipmentPayloadModel == undefined) {
      this._equipmentPayloadModel = value;
    }
    else {
      for (let i = 0; i < this._equipmentPayloadModel.equipmentList.length; i++) {
        if (this._equipmentPayloadModel.equipmentList[i] && value.equipmentList[i]) {
          this._equipmentPayloadModel.equipmentList[i].id = value.equipmentList[i].id;

          if (this._equipmentPayloadModel.equipmentList[i].adjustedTotal !== value.equipmentList[i].adjustedTotal) {
            this._equipmentPayloadModel.equipmentList[i].adjustedTotal = value.equipmentList[i].adjustedTotal;
          }
          if (this._equipmentPayloadModel.equipmentList[i].initialTotal !== value.equipmentList[i].initialTotal) {
            this._equipmentPayloadModel.equipmentList[i].initialTotal = value.equipmentList[i].initialTotal;
          }
        }
      }
      this._equipmentPayloadModel.equipmentTotalCost = value.equipmentTotalCost;
      this._equipmentPayloadModel.equipmentInitialCost = value.equipmentInitialCost;
    }
  }
  get equipmentPayloadModel() {
    return this._equipmentPayloadModel;
  }

  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  equipmentAsync = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;

  alive = true;
  added = false;
  gridRowLength: number;


  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade, private translocoService: TranslocoService) {
  }

  ngOnInit() {
  }

  onRowUpdating(event) {
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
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

  deleteRow(data) {
    this.dataSourceDeleting(data.row.key.id);
  }

  dataSourceDeleting(key: string) {
    const targetIndex = this._equipmentPayloadModel.equipmentList.findIndex(el => el.id === key);
    this._equipmentPayloadModel.equipmentList[targetIndex].delete = true;
    this.saveEquipment.emit(this._equipmentPayloadModel);
    this.equipmentPayloadModel.equipmentList.splice(targetIndex, 1);
  }

  addEquipment() {
    const newEquipment: EquipmentViewModel = {
      id: null,
      equipment: '[' + this.translocoService.translate('closeout.rentalEquipmentTab.addRentalEquipment') + ']',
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
    this._equipmentPayloadModel.equipmentList.push(newEquipment);
    this.saveEquipment.emit(this._equipmentPayloadModel);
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

  onContentReady(e) {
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

  ngOnDestroy() {
    this.alive = false;
  }
}
