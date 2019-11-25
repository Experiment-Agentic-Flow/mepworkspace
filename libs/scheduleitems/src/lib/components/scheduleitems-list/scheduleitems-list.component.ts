import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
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
export class ScheduleItemsListComponent implements OnInit, AfterViewInit {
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
  }

  ngOnInit() {
  }

  ngAfterViewInit() {
    this.addNewRow();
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

    if (thisItem.symbol && thisItem.symbol.trim() === '') {
      e.isValid = false;
    }

    if (thisItem.description && thisItem.description.trim() === '') {
      e.isValid = false;
    }

    if (thisItem.itemType && thisItem.itemType.trim() === '') {
      e.isValid = false;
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

  onInitNewRow(e) {
    this.added = true;

    e.data.id = null;
    e.data.symbol = '';
    e.data.description = '';
    e.data.itemType = '';
    e.data.labor = 0.000;
    e.data.price = 0.00;
    e.data.quantityType = QuantityType.countBased;
  }

  addNewRow() {
    this.dataGrid.instance.addRow();
  }

  deleteRow(data, event) {
    event.stopPropagation();

    console.log("Delete not yet implemented");
  }
}