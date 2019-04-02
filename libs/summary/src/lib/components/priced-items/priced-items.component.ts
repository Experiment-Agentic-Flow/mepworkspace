import { Component, OnInit, ViewChild } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { group } from "@angular/animations";

declare interface GroupInfo { 
  key: string[],
  isExpanded: boolean,
  rowKeys: string[];
}

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['./priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit {

  dataSource;
  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  selectedRowKeys = [];
  groupState: { [groupRowKey: string]: GroupInfo } = { };
  private readonly keyFieldName = 'id';

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.summaryFacade.pricedItems$.subscribe((data) => {
      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.map(pricedItem => new PricedItemViewModel(pricedItem)),
            key: this.keyFieldName,
            onUpdating: (key, update) => this.dataSourceUpdating(key, update)
          })
      });
      this.dataSource.load().done(() => { });
    });
  }

  dataSourceUpdating(key: string, update: Partial<Pick<PricedItem, UpdatablePropertyNames>>) {

    switch (Object.keys(update)[0]) {
      case 'discountMultiplier':
        {
          this.summaryFacade.updatePricedItemDiscountMultiplier(key, Object.values(update)[0]);
          break;
        }
      case 'netPrice':
        {
          this.summaryFacade.updatePricedItemNetPrice(key, Object.values(update)[0]);
          break;
        }
      case 'laborHours':
        {
          this.summaryFacade.updatePricedItemLaborHours(key, Object.values(update)[0]);
          break;
        }
    }
  }

  onExporting(e) {
    e.component.beginUpdate();
    e.component.columnOption('priceUnit', 'visible', true);
  };

  onExported(e) {
    e.component.columnOption('priceUnit', 'visible', false);
    e.component.endUpdate();
  }

  onRowExpanding(e) {
    console.log(e.key.toString());
    this.groupState[e.key.toString()].isExpanded = true;
  }

  onRowCollapsing(e) {
    this.groupState[e.key.toString()].isExpanded = false;
  }

  onContentReady(e) {
    for (const [_, groupInfo] of Object.entries(this.groupState)) {
      if (groupInfo.isExpanded) {
        e.component.expandRow(groupInfo.key)
      }
    }
  }

  formatPriceSummaryTotal(e) {
    return parseFloat(e.value).toFixed(2);
  }

  formatLaborSummaryTotal(e) {
    return parseFloat(e.value).toFixed(3);
  }

  onOptionChanged(e) {
    // Clear group state on both ungroup all and ungroup of specific column.
    if (e.fullName.indexOf(".groupIndex") > 1 && ((!e.value && e.previousValue === 0) ||  e.value === -1)) 
    {
      this.groupState = {};
    }
  }

  isGroupSelected(e) {

    const groupInfo = this.groupState[e.key.toString()];

    if(!groupInfo) return;

    let selectedRowsCount = 0;
    for (let i = 0; i < groupInfo.rowKeys.length; i++) {
      if(this.selectedRowKeys.indexOf(groupInfo.rowKeys[i]) >= 0) {
        selectedRowsCount++;
      }
      else if(selectedRowsCount > 1) { break; }
    }

    return (selectedRowsCount === groupInfo.rowKeys.length ? true : (selectedRowsCount > 0 ? undefined : false));
  }

  toggleGroupRowSelection(isChecked, e) {

    if(isChecked === undefined) return;

    const groupInfo = this.groupState[e.key.toString()];
    
    isChecked ? e.component.selectRows(groupInfo.rowKeys, true) : e.component.deselectRows(groupInfo.rowKeys);
  }

  onRowPrepared(e) {
    
    if (e.rowType !== "group") return;
    
    const groupRowKey = e.key.toString();

    if(!this.groupState[groupRowKey]) {
      const groupInfo = { 
        key: e.key,        
        isExpanded: e.data.items ? true : false,
        rowKeys: [],
      };

      this.getRowKeysForGroup(groupInfo, e.data);     
      
      this.groupState[groupRowKey] = groupInfo;
    }
  }

  private getRowKeysForGroup(groupInfo: GroupInfo, groupRowData) {

    const dataItems = groupRowData.items || groupRowData.collapsedItems;

    for (let i = 0; i < dataItems.length; i++) {
        const childItems = dataItems[i].items || dataItems[i].collapsedItems;
        if (childItems) {
          this.getRowKeysForGroup(groupInfo, dataItems[i]);
        } else {
          groupInfo.rowKeys.push(dataItems[i][this.keyFieldName]);
        }
    }
  }
}
