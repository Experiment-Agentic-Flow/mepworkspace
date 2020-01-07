import { Component, OnInit, Output, EventEmitter, LOCALE_ID, Inject, Input, OnDestroy, ViewChild } from '@angular/core';
import { GeneralExpenseViewModel, GeneralExpensePayloadModel, CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss']
})
export class GetabComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;


  public _generalExpensePayloadModel: GeneralExpensePayloadModel;

  @Input() set generalExpensePayloadModel(value: GeneralExpensePayloadModel) {
    //devnote: if we don't do if/else logic here, the else condition would run continually
    //as proven by clicking anywhere in the page will cause the for loop to get hit w/o the if/else
    //because of the required if block/we handle the add with a push and a delete with a splice
    //per if block won't be hit on add/delete row
    if (!this._generalExpensePayloadModel || this._generalExpensePayloadModel == undefined) {
      this._generalExpensePayloadModel = value;
    }
    else {
      for (let i = 0; i < this._generalExpensePayloadModel.generalExpenseList.length; i++) {

        if (this._generalExpensePayloadModel.generalExpenseList[i] && value.generalExpenseList[i]) {
          this._generalExpensePayloadModel.generalExpenseList[i].id = value.generalExpenseList[i].id;
          if (this._generalExpensePayloadModel.generalExpenseList[i].adjustedTotal !== value.generalExpenseList[i].adjustedTotal) {
            this._generalExpensePayloadModel.generalExpenseList[i].adjustedTotal = value.generalExpenseList[i].adjustedTotal;
          }
          if (this._generalExpensePayloadModel.generalExpenseList[i].initialTotal !== value.generalExpenseList[i].initialTotal) {
            this._generalExpensePayloadModel.generalExpenseList[i].initialTotal = value.generalExpenseList[i].initialTotal;
          }
        }
      }
      this._generalExpensePayloadModel.generalExpenseTotalCost = value.generalExpenseTotalCost;
      this._generalExpensePayloadModel.generalExpenseInitialCost = value.generalExpenseInitialCost;
    }
  }

  get generalExpensePayloadModel() {
    return this._generalExpensePayloadModel;
  }

  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  generalExpenseAsync = this.closeoutFacade.generalExpense$;
  alive = true;


  @ViewChild('gridContainerGeneralExpense', { static: true }) generalExpenseDataGrid;
  added = false;
  gridRowLength: number;

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private licenseFacade: LicenseFacade, private translocoService: TranslocoService) { }

  ngOnInit() {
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

  deleteRow(data) {
    this.dataSourceDeleting(data.row.key.id);
  }

  dataSourceDeleting(key: string) {
    const targetIndex = this._generalExpensePayloadModel.generalExpenseList.findIndex(ep => ep.id === key);
    this._generalExpensePayloadModel.generalExpenseList[targetIndex].delete = true;
    this.saveGeneralExpense.emit(this._generalExpensePayloadModel);
    this._generalExpensePayloadModel.generalExpenseList.splice(targetIndex, 1);
  }

  addGeneralExpense() {

    const newGeneralExpense: GeneralExpenseViewModel = {
      id: null,
      generalExpense: '[' + this.translocoService.translate('closeout.generalExpenses.addGeneralExpense') + ']',
      quantity: 0,
      cost: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false
    };
    this._generalExpensePayloadModel.generalExpenseList.push(newGeneralExpense);
    this.saveGeneralExpense.emit(this._generalExpensePayloadModel);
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
