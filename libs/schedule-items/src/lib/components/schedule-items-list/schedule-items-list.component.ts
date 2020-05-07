import { Component, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { ScheduleItem, QuantityType } from '../../models/schedule-item.model';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { takeWhile, map, take } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { ScheduleItemType } from '../../models/schedule-item-type.model';
import * as _ from 'lodash';
import { formatDate } from '@angular/common';
import { StateService } from '../../application-services/state.service';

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
  itemTypes: (ScheduleItemType & { isNew?: boolean })[] = [];
  scheduleItems: ScheduleItem[];
  quantityTypes: LocalizedQuantityType[] = [];
  lookupColumnOptions;
  rowToFocus;
  columnToFocus;

  @ViewChild('scheduleItemsGrid', { static: false }) scheduleItemsGrid: DxDataGridComponent;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, translocoService: TranslocoService, private gridService: GridRowManagerService<ScheduleItem>,
    private stateService: StateService) {
    this.translator = translocoService.translateObject('scheduleitems');

    this.quantityTypes = this.getQuantityTypes();

    this.scheduleItemsFacade.scheduleItemTypes$.pipe(
      takeWhile(() => this.alive),
      map(types => _.cloneDeep(types))
    )
      .subscribe(types => {
        this.itemTypes = types;
      });

    this.scheduleItemsFacade.scheduleItems$.pipe(
      takeWhile(() => this.alive),
      map(items => {
        for (let i = 0; i <= items.length - 1; i++) {
          items[i].itemTypeName = this.lookupItemTypeName(items[i].itemTypeId);
          items[i].quantityTypeName = this.lookupQuantityTypeName(items[i].quantityType);
          const itemType = this.itemTypes.find(type => type.id === items[i].itemTypeId);
          if (itemType) {
            items[i].itemTypeName = itemType.name;
          }
        }
        return items;
      })
    )
      .subscribe(items => {
        this.gridService.setDataSource(items);
      });

    this.gridService.rowAdded$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe(newScheduleItem => {
        const insertedItemType = this.itemTypes.find(type => type.id === newScheduleItem.itemTypeId && type.isNew)
        if (insertedItemType) {
          const { isNew, ...newItemType } = insertedItemType;
          scheduleItemsFacade.saveScheduleItemType(newItemType);
        }
        this.scheduleItemsFacade.addScheduleItem(newScheduleItem);
      });

    this.gridService.rowUpdated$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe(editedScheduleItem => {
        const insertedItemType = this.itemTypes.find(type => type.id === editedScheduleItem.itemTypeId && type.isNew)
        if (insertedItemType) {
          const { isNew, ...newItemType } = insertedItemType;
          scheduleItemsFacade.saveScheduleItemType(newItemType);
        }
        this.scheduleItemsFacade.saveScheduleItem(editedScheduleItem);
      });

    this.gridService.rowDeleted$.pipe(
      takeWhile(() => this.alive)
    )
      .subscribe(deletedItem => {
        scheduleItemsFacade.deleteScheduleItem(deletedItem);
      });

    this.setupItemTypeLookupEditor();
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
      isUsed: false,
      itemTypeId: null,
      quantityType: QuantityType.countBased,
      quantityTypeName: this.lookupQuantityTypeName(QuantityType.countBased)
    }
    config.aptrinsicPrefix = 'Schedule Item';

    this.gridService.initialize(this.scheduleItemsGrid, config);
  }

  deleteRow = (e) => {
    if (!e.row.key.isUsed) {
      this.gridService.deleteRow(e.row.key.id);
    }
  }

  validateSymbolUnique = (e: { value: string, data: ScheduleItem }) => {
    const result = !e.value || !(<ScheduleItem[]>this.scheduleItemsGrid.dataSource).find(existing => existing.symbol === e.value.trim() && existing.id !== e.data.id);
    return result;
  }

  onKeyPress = (e) => {
    if (e.event.key === 46) { // Delete key
      e.event.preventDefault();
    }
  }

  onRowPrepared(e) {
    // Solely to show the trashcan as disabled; the cell styling is done by onCellPrepared()
    if (e.rowType === 'data' && e.data && e.data.isUsed) {
      e.rowElement.classList.add('disabledTrashCan');
    }
  }

  onCellPrepared(e) {
    // Only Item Type & Quantity Is columns should be disabled for in use items
    if (e.rowType === 'data' && e.data && e.data.isUsed && (e.column.dataField === 'itemTypeId' || e.column.dataField === 'quantityType')) {
      e.cellElement.style.opacity = 0.5;
    }
  }

  onEditingStart(e) {
    if (e.data && e.data.isUsed && (e.column.dataField === 'itemTypeId' || e.column.dataField === 'quantityType')) {
      e.cancel = true;
    }
  }

  /**
   * Used to set both the id and name values for item type. This is required as we are using calculateDisplayValue
   * and as such for new entries this value has to be set otherwise we would see a blank cell.
   */
  setItemTypeValue = (rowData, itemTypeId) => {
    rowData.itemTypeId = itemTypeId;
    rowData.itemTypeName = this.lookupItemTypeName(itemTypeId);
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
      placeholder: '',
      noDataText: this.translator['enterOrTabToCreate'],
      acceptCustomValue: true,
      onSelectionChanged: (e) => {
        // Handle closing of editor after a item has been selected.
        if (e.component._options.opened) {
          this.scheduleItemsGrid.instance.closeEditCell();
        }
      },
      onCustomItemCreating: (e) => {
        if (!e.text) {
          e.customItem = null;
          return;
        }
        const existingItemType = this.itemTypes.find(type => type.name.trim().toLocaleLowerCase() === e.text.trim().toLocaleLowerCase());
        if (!existingItemType) {
          const newItemType = {
            id: Guid.create().toString(),
            name: e.text.trim(),
            isNew: true
          };
          this.itemTypes.push(newItemType);
          e.customItem = newItemType;
          var itemGrid = this.scheduleItemsGrid.instance;
          // Put focus on next cell in this row (necessary for keyboard input creating new item type for existing item
          
          let curRow = e.element.closest('.dx-row');
          let curCell = e.element.closest('td');
          let curColNum = parseInt(curCell.getAttribute('aria-colindex'));
          let curRowNum = parseInt(curRow.getAttribute('aria-rowindex')) - 1;

          this.gridService.setCellToFocus(curRowNum, curColNum);
        }
        else {
          e.customItem = existingItemType;
        }
      }
    }
  }

  private lookupItemTypeName(typeId: string) {
    const itemType = this.itemTypes.find(type => type.id === typeId);
    return itemType ? itemType.name : '';
  }

  private lookupQuantityTypeName(quantityType: QuantityType) {
    const localizedType = this.quantityTypes.find(type => type.id === quantityType);
    return localizedType ? localizedType.description : '';
  }

  exportToExcel() {
    this.scheduleItemsGrid.instance.exportToExcel(false);
  }

  onExporting(e) {
    this.stateService.estimateName$.pipe(
      take(1),
      map(estName => {
        const fileName = `${estName} - schedule items - ${formatDate(new Date(), 'yyyy-MM-dd-HH-mm', 'en')}`;
        return fileName.replace(/[/\\?%*:|"<>]/g, '_');  // Replace illegal characters with underscores
      })
    )
      .subscribe(fileName => {
        e.fileName = fileName;
      });
  };
}
