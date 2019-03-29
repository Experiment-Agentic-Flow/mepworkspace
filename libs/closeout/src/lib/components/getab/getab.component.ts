import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Output, EventEmitter, LOCALE_ID, Inject } from '@angular/core';
import { GeneralExpenseViewModel, GeneralExpensePayloadModel, CloseoutFacade, NewGeneralExpenseViewModel, UpdatablePropertyNamesGeneralExpense } from '@hcworkspace/persist';
import { getLocaleCurrencySymbol } from '@angular/common';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss']
})
export class GetabComponent implements OnInit {

  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();
  dataSource;
  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedGeneralExpensePayload: GeneralExpensePayloadModel
  generalExpenseAsync = this.closeoutFacade.generalExpense$;
  currencyCode: string;

  newGeneralExpense: GeneralExpenseViewModel = {
    id: null,
    estimateId: null,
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
  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string) { }

  ngOnInit() {
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
    this.closeoutFacade.generalExpense$.subscribe((data) => {
      this.updatedGeneralExpensePayload = data;

      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.generalExpenseList.map(generalExpenseItem => new NewGeneralExpenseViewModel(generalExpenseItem)),
            key: 'id',
            onUpdating: (key, update) => this.dataSourceUpdating(key, update),
          }),
      });

      this.dataSource.load().done(() => { });
    });

  }
  deleteRow(data) {
    this.dataSourceDeleting(data.row.rowIndex);
  }

  dataSourceDeleting(index: number) {
    this.updatedGeneralExpensePayload.generalExpenseList[index].delete = true;
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<GeneralExpenseViewModel, UpdatablePropertyNamesGeneralExpense>>) {
    const generalExpenseListIndex = this.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'generalExpense':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].generalExpense = update.generalExpense;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
      case 'quantity':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].quantity = update.quantity;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
      case 'cost':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].cost = update.cost;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
      case 'tax':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].tax = update.tax;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
      case 'overhead':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].overhead = update.overhead;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
      case 'markup':
        {
          this.updatedGeneralExpensePayload.generalExpenseList[generalExpenseListIndex].markup = update.markup;
          this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
          break;
        }
    }

  }

  addGeneralExpense() {
    this.updatedGeneralExpensePayload.generalExpenseList.push(this.newGeneralExpense);
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }


  // penciled in here if we turn it tup
  // onExporting(e) {
  //   e.component.beginUpdate();
  // };

  // onExported(e) {
  //   e.component.endUpdate();
  // }

  onCellPrepared(e) {
    if (e.rowType === 'data' && (e.columnIndex === 3 || e.columnIndex === 7)) {
      e.cellElement.bgColor = '#f7f8fa';
    }
  }

}
