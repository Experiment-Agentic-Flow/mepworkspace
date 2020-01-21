import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent, DxLookupComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType } from '../../models/schedule-item.model';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { take, takeWhile, concatMap, filter, map, tap, mapTo } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import * as _ from 'lodash';
import { BehaviorSubject, ReplaySubject } from 'rxjs';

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
  itemTypes: (ScheduleItemType & { inserted?: boolean })[] = [];
  scheduleItems: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;

  @ViewChild('scheduleItemsGrid', { static: false }) scheduleItemsGrid: DxDataGridComponent;
  
  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.scheduleItemsFacade.scheduleItemTypes$.pipe(
      takeWhile(() => this.alive),
      map(types => _.cloneDeep(types))
    )
      .subscribe(types => {
        this.itemTypes = types;
      });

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

      this.setupItemTypeLookupEditor();
  }

  getItemTypeName(rowData: ScheduleItem): string {
    if(rowData && rowData.itemTypeId) {
      return this.itemTypes.find(x => x.id === rowData.itemTypeId).name;
    }
    return '';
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
      laborHours: 0.000,
      unitPrice: 0.00,
      itemTypeId: null,
      quantityType: null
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
    if (e.event.key === 46) {  e.event.preventDefault(); } // Delete key
  }

  private getQuantityTypes(): LocalizedQuantityType[] {
    return [
      {
        id: QuantityType.countBased,
        description: this.translator[QuantityType.countBased.charAt(0).toLowerCase() + QuantityType.countBased.slice(1)]
      },
      {
        id: QuantityType.lengthBased,
        description: this.translator[QuantityType.lengthBased.charAt(0).toLowerCase() + QuantityType.lengthBased.slice(1)]
      }
    ]
  }

  private setupItemTypeLookupEditor() {
    this.lookupColumnOptions = {
      maxLength: 20,
      placeholder: this.translocoService.translateObject('scheduleitems.itemTypePlaceholder'),
      acceptCustomValue: true,
      onKeyPress: () => { },
      onCustomItemCreating: (e) => {
        if (!e.text) {
          e.customItem = null;
          return e.customItem;
        }
        const existingItemType = this.itemTypes.find(type => type.name.trim().toLocaleLowerCase() === e.text.trim().toLocaleLowerCase());
        if (!existingItemType) {
          const newItem = {
            id: Guid.create().toString(),
            name: e.text.trim(),
            inserted: true
          };
          this.itemTypes.push(newItem);
          e.customItem = newItem;
        }
        else {
          e.customItem = existingItemType;
        }
        return e.customItem;
      }
    }
  }
}