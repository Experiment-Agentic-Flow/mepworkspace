import { Component, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';

// TODO: Move to models folder
export enum QuantityType {
  countBased = "countBased",
  lengthBased = "lengthBased"
}

// TODO: Move to models folder (or extend AuditTrailRecord interface?)
export interface ScheduleItem {
  id: string;
  symbol: string;
  description: string;
  itemType: string;
  labor: number;
  price: number;
  quantityType: QuantityType;
}

@Component({
  selector: 'mep-scheduleitems-list',
  templateUrl: './scheduleitems-list.component.html',
  styleUrls: ['./scheduleitems-list.component.scss']
})
export class ScheduleItemsListComponent implements OnInit {
  translator: any;
  localizationLanguage = "en-US";

  added = false;
  gridRowLength: number;
  isValid = true;

  showBusy$ = new BehaviorSubject(false);
  public dataSource$: BehaviorSubject<ScheduleItem[]>;
  itemTypes: string[] = ['Equipment'];
  quantityTypes: string[];

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(private translocoService: TranslocoService) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.buildLocalizedQuantityTypes();

    const emptySi: ScheduleItem[] = [];
    this.dataSource$ = new BehaviorSubject(emptySi);
    this.addNewRow();
  }

  ngOnInit() {
  }

  buildLocalizedQuantityTypes() {
    this.quantityTypes = [];
    Object.values(QuantityType).forEach(qt => {
      this.quantityTypes.push(this.translator[qt]);
    });
  }

  onContentReady(e) {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {  // Don't do this twice as onContentReady fires multiple times
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.dataGrid.instance.getCellElement(this.gridRowLength, 'symbol');
          this.dataGrid.instance.focus(cell);
          this.dataGrid.instance.editCell(this.gridRowLength, 'symbol');
        }, 700);
      }
    }
  }

  onEditorPreparing(e) {
    if (e.parentType === 'dataRow') {
      switch (e.dataField) {
        case 'symbol':
          e.editorOptions.maxLength = 20;
          break;

        case 'description':
        case 'itemType':
          e.editorOptions.maxLength = 100;
          break;
      }
    }
  }

  onRowValidating(e) {
    this.isValid = true;
    const thisItem: any = {};

    // Editing an existing row (e.newData will only contain the newly edited cell)
    if (e.newData.symbol !== undefined) {
      thisItem.symbol = e.newData.symbol;
    }
    if (e.newData.description !== undefined) {
      thisItem.description = e.newData.description;
    }
    if (e.newData.itemType !== undefined) {
      thisItem.itemType = e.newData.itemType;
    }

    if (thisItem.symbol.trim() === '') {
      e.isValid = false;
      e.newData.symbol = '';
    }

    if (thisItem.description.trim() === '') {
      e.isValid = false;
      e.newData.description = '';
    }

    if (thisItem.itemType.trim() === '') {
      e.isValid = false;
      e.newData.itemType = '';
    }

    if (!e.isValid) {
      this.isValid = false;
      // Workaround because sometimes the datagrid sometimes does not display the error message if it is on the last row of the grid
      let erRow = e.element.querySelector(".dx-invalid-message");
      if (erRow) {
        e.component.getScrollable().scrollToElement(erRow);
      }
    }
  }

  addNewRow() {
    this.added = true;
    const newData: ScheduleItem = {
      id: '',
      symbol: '',
      description: '',
      itemType: '',
      labor: 0.000,
      price: 0.00,
      quantityType: QuantityType.countBased
    };
    const si = this.dataSource$.value;
    si.push(newData);
    this.dataSource$.next([...si]);
  }

  async deleteRow(data, event) {
    event.stopPropagation();

    console.log("Delete not yet implemented");
  }
}