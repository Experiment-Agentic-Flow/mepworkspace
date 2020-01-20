import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType, ScheduleItemType } from '../../models/schedule-item.model';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { take, takeWhile, concatMap, filter, map, tap, mapTo } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { concat } from 'rxjs';
export class LocalizedQuantityType {
  id: string;
  description: string;
}

@Component({
  selector: 'mep-scheduleitems-list',
  templateUrl: './schedule-items-list.component.html',
  styleUrls: ['./schedule-items-list.component.scss'],
  providers: [GridRowManagerService]
})
export class ScheduleItemsListComponent implements OnDestroy, AfterViewInit {

  translator: any;
  alive = true;
  itemTypes: (ScheduleItemType & { inserted?: boolean})[] = [];
  scheduleItems: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;

  @ViewChild('scheduleItemsGrid', { static: false }) scheduleItemsGrid: DxDataGridComponent;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.scheduleItemsFacade.scheduleItemTypes$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe((itemTypes) => {
        this.itemTypes = itemTypes;
      });

    this.lookupColumnOptions = {
      maxLength: 100,
      placeholder: translocoService.translateObject('itemTypePlaceholder'),
      acceptCustomValue: true,
      onCustomItemCreating: (e) => {
        if (e.text) {
          const newItem = {
            name: e.text,
            id: Guid.create().toString(),
            inserted: true
          };
          this.itemTypes.push(newItem);
          e.customItem = newItem;
        }
      }
    }

    this.quantityTypes = this.getQuantityTypes();

    this.gridService.rowAdded$
      .subscribe(newScheduleItem => {
        const insertedItemType = this.itemTypes.find(type => type.id === newScheduleItem.itemTypeId && type.inserted)
        if (insertedItemType) {
          const { inserted, ...newItemType } = insertedItemType;
          scheduleItemsFacade.saveScheduleItemType(newItemType); 
        }
        this.scheduleItemsFacade.saveScheduleItem(newScheduleItem);
      });
  }

  ngOnDestroy() {
    this.alive = false;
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
      quantityType: QuantityType.countBased
    }

    this.scheduleItemsFacade.scheduleItems$.pipe(
      take((1)),
    )
      .subscribe(items => {
        this.gridService.initialize(this.scheduleItemsGrid, config, items);
      });
  }

  deleteRow = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateSymbolUnique = (e: { value: string, data: ScheduleItem }) => {
    return !e.data.symbol || !(<ScheduleItem[]>this.scheduleItemsGrid.dataSource).find(existing => existing.symbol === e.data.symbol.trim() && existing.id !== e.data.id);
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
      }
    ]
  }
}