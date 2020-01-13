import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { of, BehaviorSubject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType, ScheduleItemType } from '../../models/scheduleitem.model';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { map, take } from 'rxjs/operators';
import { Guid } from 'guid-typescript';

export class LocalizedQuantityType {
  id: string;
  description: string;
}

@Component({
  selector: 'mep-scheduleitems-list',
  templateUrl: './scheduleitems-list.component.html',
  styleUrls: ['./scheduleitems-list.component.scss'],
  providers: [GridRowManagerService]
})
export class ScheduleItemsListComponent implements OnInit, OnDestroy, AfterViewInit {
  translator: any;
  localizationLanguage = "en-US";

  isValid = true;
  itemTypesDataSource: ScheduleItemType[] = [];
  dataSource: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;
  selectedValue: any;

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(private scheduleitemsFacade: ScheduleitemsFacade, translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.gridService.rowAdded$.subscribe(x => {
      console.dir(x);
    });

    this.scheduleitemsFacade.scheduleItemTypes$.subscribe((itemTypes) => {
      this.itemTypesDataSource = itemTypes;
    });

    this.scheduleitemsFacade.allScheduleItems$.pipe(
      take((1)),
    )
      .subscribe(items => {
        this.dataSource = [...items];
      });

    this.itemTypesDataSource.push({ name: 'Equipment', id: "11111" });

    this.lookupColumnOptions = {
      maxLength: 100,
      placeholder: translocoService.translateObject('itemTypePlaceholder'),
      acceptCustomValue: true,
      onCustomItemCreating: (e) => {
        if (e.text) {
          const newItem = {
            name: e.text,
            id: undefined
          };
          this.itemTypesDataSource.push(newItem);
          e.customItem = newItem;
        }
      }
    }

    this.quantityTypes = this.getQuantityTypes();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  ngAfterViewInit() {
    const config = new NewRowConfig<ScheduleItem>();
    config.newRowPosition = 'bottom';
    config.autoAddNewRow = true;
    config.newRowData = {
      symbol: null,
      description: null,
      labor: 0.000,
      price: 0.00,
      itemTypeId: null,
      //itemType: null,
      quantityType: QuantityType.countBased
    }

    this.gridService.initialize(this.dataGrid, config, this.dataSource);
  }

  deleteRow = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateSymbolUnique = (e: { value: string, data: ScheduleItem }) => {
    return !e.data.symbol || !(<ScheduleItem[]>this.dataGrid.dataSource).find(existing => existing.symbol === e.data.symbol.trim() && existing.id !== e.data.id);
  }

  onKeyPress = (e) => {
    if (e.event.key === 46) {  // Delete key
      e.event.preventDefault();
    }
  }

  private getQuantityTypes(): LocalizedQuantityType[] {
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
}