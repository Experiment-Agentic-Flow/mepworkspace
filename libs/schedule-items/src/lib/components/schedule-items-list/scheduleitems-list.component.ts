import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType, ScheduleItemType } from '../../models/schedule-item.model';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { take, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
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
  alive = true;
  itemTypes: ScheduleItemType[] = [];
  scheduleItems: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;

  @ViewChild('scheduleItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');

    scheduleItemsFacade.loadAll();

    this.scheduleItemsFacade.scheduleItemTypes$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe((itemTypes) => {
        itemTypes.push({ id: '1', name: 'Equipment' })
        this.itemTypes = itemTypes;
      });

    this.scheduleItemsFacade.scheduleItems$.pipe(
      take((1)),
    )
      .subscribe(items => {
        this.scheduleItems = [...items];
      });


    this.lookupColumnOptions = {
      maxLength: 100,
      placeholder: translocoService.translateObject('itemTypePlaceholder'),
      acceptCustomValue: true,
      onCustomItemCreating: (e) => {
        if (e.text) {
          const newItem = {
            name: e.text,
            id: Guid.create().toString()
          };
          this.itemTypes.push(newItem);
          e.customItem = newItem;
        }
      }
    }

    this.quantityTypes = this.getQuantityTypes();

    this.gridService.rowAdded$.subscribe((addedItem) => {
      this.saveNewSchedleItem(addedItem);
    });
  }

  ngOnInit() {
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

    this.gridService.initialize(this.dataGrid, config, this.scheduleItems);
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

  private saveNewSchedleItem(addedItem: ScheduleItem) {
    this.scheduleItemsFacade.saveScheduleitem(addedItem);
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