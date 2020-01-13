import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, pipe } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType } from '../../models/scheduleitem.model';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';
import { map } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';

export class LocalizedQuantityType {
  id: string;
  description: string;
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
  itemTypesDataSource: DataSource;
  showBusy$ = new BehaviorSubject(false);
  public dataSource$: Observable<ScheduleItem[]>;
  itemTypes = [{text: 'Equipment',id: "11111"}];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  

  constructor(private scheduleitemsFacade: ScheduleitemsFacade, private translocoService: TranslocoService) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.showBusy$ = new BehaviorSubject(true);
    this.dataSource$ = combineLatest(this.scheduleitemsFacade.allScheduleitems$).pipe(map(([allItems]) => {
        setTimeout(() => {
        this.showBusy$.next(false);
      });
      return [...allItems];
    }));

    this.itemTypesDataSource = new DataSource(this.itemTypes);
    
    this.lookupColumnOptions = {
      maxLength: 100, 
      placeholder: translocoService.translateObject('itemTypePlaceholder'),
      acceptCustomValue: true,
      onCustomItemCreating: (e) => {
        if (e.text) {
          const newGuid = Guid.create().toString();
          const newItem = {
            text: e.text,
            id: newGuid
          };
          this.itemTypesDataSource.store().insert(newItem);
          this.itemTypesDataSource.load();
          e.customItem = newItem;
        }
      }
    } 

  
    this.quantityTypes = this.getQuantityTypes();
  }

  ngOnInit() {
  }

  ngAfterViewInit() {
    if (this.dataGrid) {
      this.addNewRow(undefined);
    }
  }

  getQuantityTypes(): LocalizedQuantityType[] {
    return [
      {
        id: QuantityType.countBased,
        description: this.translator[QuantityType.countBased]
      },
      {
        id: QuantityType.lengthBased,
        description: this.translator[QuantityType.lengthBased]
      },
    ]
  }

  onContentReady = (e) => {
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

  onEditorPreparing = (e) => {
    if (e.parentType === 'dataRow') {
      e.editorOptions.onFocusIn = (args) => {
        if (e.dataField !== 'itemType' && e.dataField !== 'quantityType') {
          args.element.querySelector('.dx-texteditor-input').select();
        }
      }
    }
  }

  addNewItemType(e) {
    
  }

  onInitNewRow(e) {
    this.added = true;

    e.data.id = null;
    e.data.labor = 0.000;
    e.data.price = 0.00;
    e.data.quantityType = QuantityType.countBased;
  }

  addNewRow = (e) => {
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