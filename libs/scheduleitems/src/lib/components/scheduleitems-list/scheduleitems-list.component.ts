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
    this.addNewRow(undefined);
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
          e.editorOptions.placeholder = this.translocoService.translate('scheduleitems.symbolPlaceholder');
          break;

        case 'description':
          e.editorOptions.maxLength = 100;
          e.editorOptions.placeholder = this.translocoService.translate('scheduleitems.descriptionPlaceholder');
          break;

        case 'itemType':
          e.editorOptions.maxLength = 100;
          e.editorOptions.placeholder = this.translocoService.translate('scheduleitems.itemTypePlaceholder');
          break;
      }
    }
  }

  onInitNewRow(e) {
    this.added = true;

    e.data.id = null;
    e.data.labor = 0.000;
    e.data.price = 0.00;
    e.data.quantityType = QuantityType.countBased;
  }

  addNewRow(e) {
    if (e) {
      e.stopPropagation();
    }

    this.dataGrid.instance.addRow();
  }

  deleteRow(data, event) {
    event.stopPropagation();

    console.log("Delete not yet implemented");
  }
}