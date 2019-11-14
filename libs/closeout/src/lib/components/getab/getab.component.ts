import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Output, EventEmitter, LOCALE_ID, Inject, Input, OnDestroy, ViewChild } from '@angular/core';
import { GeneralExpenseViewModel, GeneralExpensePayloadModel, CloseoutFacade, NewGeneralExpenseViewModel, UpdatablePropertyNamesGeneralExpense, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, takeWhile, take } from 'rxjs/operators';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss']
})
export class GetabComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedGeneralExpensePayload: GeneralExpensePayloadModel
  generalExpenseAsync = this.closeoutFacade.generalExpense$;
  alive = true;
  dataSourceLength = 0;
  newGeneralExpense: GeneralExpenseViewModel = {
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
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  @ViewChild('gridContainerGeneralExpense', { static: true }) generalExpenseDataGrid;
  added = false;
  gridRowLength: number;

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private licenseFacade: LicenseFacade) { }

  ngOnInit() {

    this.dataSource$ = this.closeoutFacade.generalExpense$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({

          data: data.generalExpenseList.map(generalExpenseItem => new NewGeneralExpenseViewModel(generalExpenseItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.generalExpense$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedGeneralExpensePayload = {...x};
    });
  }

  deleteRow(data) {
    this.dataSourceDeleting(data.row.key);
  }

  dataSourceDeleting(key: string) {
    this.updatedGeneralExpensePayload.generalExpenseList.find(ep => ep.id === key).delete = true;
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<GeneralExpenseViewModel, UpdatablePropertyNamesGeneralExpense>>) {
    const generalExpenseListIndex = this.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'generalExpense':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].generalExpense = update.generalExpense;
          break;
        }
      case 'quantity':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].quantity = update.quantity;
          break;
        }
      case 'cost':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].cost = update.cost;
          break;
        }
      case 'tax':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].tax = update.tax
          break;
        }
      case 'overhead':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].overhead = update.overhead;
          break;
        }
      case 'markup':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].markup = update.markup;
          break;
        }

    }
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }

  addGeneralExpense() {
    this.updatedGeneralExpensePayload.generalExpenseList.push(this.newGeneralExpense);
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

  ngOnDestroy() {
    this.alive = false;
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
}
