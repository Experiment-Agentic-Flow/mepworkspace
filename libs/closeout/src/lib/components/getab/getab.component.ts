import { Component, Output, EventEmitter, LOCALE_ID, Inject, Input, OnDestroy, ViewChild } from '@angular/core';
import { GeneralExpensePayloadModel, CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take, filter, map, takeWhile, switchMapTo, delay } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss']
})
export class GetabComponent {
  @ViewChild('gridContainerGeneralExpense', { static: true }) generalExpenseDataGrid : DxDataGridComponent;
  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;

  _generalExpensePayloadModel: GeneralExpensePayloadModel;
  @Input() 
  set generalExpensePayloadModel(value: GeneralExpensePayloadModel) {

    if(!this._generalExpensePayloadModel) {
      this._generalExpensePayloadModel = value;
    }
    else if(this._generalExpensePayloadModel.generalExpenseList.some(x=> !x.id) && !value.generalExpenseList.some(x=> !x.id)) {
      this._generalExpensePayloadModel = value;
    }
  }
  get generalExpensePayloadModel() {
    return this._generalExpensePayloadModel;
  }

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  generalExpenseAsync = this.closeoutFacade.generalExpense$;
  isWaitingForInsertsFromServer$: Observable<boolean>;
  hasLocallyAddedRows$: Observable<boolean>;

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string,private licenseFacade: LicenseFacade) { 
    this.hasLocallyAddedRows$ = timer(0, 100).pipe(
      map(() => this._generalExpensePayloadModel.generalExpenseList.some(x=> !x.id)),
      takeWhile(isLocallyAddedExist => isLocallyAddedExist, true)
    );
    this.isWaitingForInsertsFromServer$ = this.saveGeneralExpense.pipe(
                      filter(value => value.generalExpenseList.some(x=> !x.id)),
                      switchMapTo(this.hasLocallyAddedRows$)
    );
  }

  onRowUpdating(event) {
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      const equipmentUpdatedRecIndex = this._generalExpensePayloadModel.generalExpenseList.findIndex(x => x.id === newRecord.id);
      this._generalExpensePayloadModel.generalExpenseList[equipmentUpdatedRecIndex] = newRecord;
      this.saveGeneralExpense.emit(this._generalExpensePayloadModel);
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
    const targetIndex = this._generalExpensePayloadModel.generalExpenseList.findIndex(ep => ep.id === key);
    this._generalExpensePayloadModel.generalExpenseList[targetIndex].delete = true;
    this.saveGeneralExpense.emit(this._generalExpensePayloadModel);
    this._generalExpensePayloadModel.generalExpenseList.splice(targetIndex, 1);
  }
  
  onKeyPress(e) {
    
    if (e.event.keyCode === 46 /* period/decimal sign */) { //allows for integer only value
      e.event.preventDefault();
    }
  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(isUkFlag => {
        if (isUkFlag) {
          this.generalExpenseDataGrid.instance.columnOption("tax", "visible", false);
          this.generalExpenseDataGrid.instance.columnOption("overhead", "visible", false);
        }
      });
  }

  onRowValidating =(e) => {
    if(!e.isValid) {
      this.generalExpenseDataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  addGeneralExpense() {
    this.hasLocallyAddedRows$.pipe(
      filter(locallyAddedExists => !locallyAddedExists),
      delay(100),
      take(1)
    )
    .subscribe(()=> this.generalExpenseDataGrid.instance.addRow());
  }

  onInitNewRow = (e) => {
    e.data.id = null,
    e.data.quantity = 0,
    e.data.cost = 0,
    e.data.initialTotal = 0,
    e.data.tax = 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
    e.data.overhead = 0,
    e.data.markup = 0,
    e.data.adjustedTotal =  0,
    e.data.delete = false
  }

  onRowInserted = (e) => {
    this._generalExpensePayloadModel.generalExpenseList[this._generalExpensePayloadModel.generalExpenseList.length - 1] = e.data;
    this.saveGeneralExpense.emit(this._generalExpensePayloadModel);
  }

  onEditorPreparing = (e) => {
    
    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  deleteRow = (e) => {
    if(e.row.inserted) {
      this.generalExpenseDataGrid.instance.cancelEditData();
    }
    else {
      this.dataSourceDeleting(e.row.key.id);
    }
  }
}
