import { Component, OnInit, Output, EventEmitter, LOCALE_ID, Inject, Input, OnDestroy, ViewChild } from '@angular/core';
import { GeneralExpenseViewModel, GeneralExpensePayloadModel, CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss']
})
export class GetabComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Input() updatedGeneralExpensePayload: GeneralExpensePayloadModel;
  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  generalExpenseAsync = this.closeoutFacade.generalExpense$;
  alive = true;

  
  @ViewChild('gridContainerGeneralExpense', { static: true }) generalExpenseDataGrid;
  added = false;
  gridRowLength: number;

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private licenseFacade: LicenseFacade) { }

  ngOnInit() {
  }

  onRowUpdating(event) {
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      const equipmentUpdatedRecIndex = this.updatedGeneralExpensePayload.generalExpenseList.findIndex(x=>x.id === newRecord.id);
      this.updatedGeneralExpensePayload.generalExpenseList[equipmentUpdatedRecIndex] = newRecord;
      this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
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
    this.updatedGeneralExpensePayload.generalExpenseList.find(ep => ep.id === key).delete = true;
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }

  addGeneralExpense() {

    const newGeneralExpense: GeneralExpenseViewModel = {
      id: null,
      generalExpense: '[Add General Expense]',
      quantity: 0,
      cost: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false
    };
    this.updatedGeneralExpensePayload.generalExpenseList.push(newGeneralExpense);
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
    this.added = true;
  }

  onEditorPreparing(e) {
    if (e.parentType === "dataRow") {

      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  //allows for integer only value
  onKeyPress(e) {

    if (e.event.keyCode === 46 /* period/decimal sign */) {
      e.event.preventDefault();
    }
  }

  //allows columnn 1 to be ready to enter text on add new row
  onContentReady(e) {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.generalExpenseDataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {//don't do this twice as onContentReady fires mulitple times

      //console.log("gridRowLength "+this.gridRowLength)
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.generalExpenseDataGrid.instance.getCellElement(this.gridRowLength, 'generalExpense');
          this.generalExpenseDataGrid.instance.focus(cell);
          this.generalExpenseDataGrid.instance.editCell(this.gridRowLength, 'generalExpense');
        }, 700);
      }
    }
  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(flag => {
        if (flag) {
          this.generalExpenseDataGrid.instance.columnOption("tax", "visible", false);
          this.generalExpenseDataGrid.instance.columnOption("overhead", "visible", false);
        }
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
