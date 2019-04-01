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
  groupIndex: number,
  isCollasped: boolean,
  rowKeys: string[];
  loaded: boolean;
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
  groupState: { [groupName: string]: GroupInfo } = {};
  rowSelectionChanging = false;
  selectedRowKeys = [];

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.summaryFacade.pricedItems$.subscribe((data) => {
      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.map(pricedItem => new PricedItemViewModel(pricedItem)),
            key: 'id',
            onUpdating: (key, update) => this.dataSourceUpdating(key, update)
          })
      });
      this.dataSource.load().done(() => { });
    });
  }

  onOptionChanged(e) {

    if (e.fullName.indexOf("groupIndex") > 1 && e.value === -1) {
      this.groupState = {};
    }
    else if (e.fullName.indexOf("groupIndex") > 1 && e.value >= 0) {
      //e.component.expandAll(e.value - 1);
    }
  }

  onRowPrepared(e) {
    
    if (e.rowType !== "group") return;

    const groupKey = e.key.toString();
    if(!this.groupState[groupKey]) {
      const groupInfo = { 
        key: e.key,
        groupIndex: e.groupIndex,
        isCollasped: e.data.collapsedItems ? true : false,
        rowKeys: [], // unable get all row keys for group as only visible rows are available.
        loaded: false // only marked as loaded when all row keys have been identified.
      };
      
      console.dir(e.data);
      console.log("created group info for " + groupKey);
      this.groupState[groupKey] = groupInfo;
    }
  }

  identifyGroupRows(e) {

    const groupInfo = this.groupState[e.key.toString()];

    if(groupInfo && !groupInfo.loaded) {

      console.log("identifying group rows for " + e.key.toString());
      
      const groupedRows: any[] = e.data.collapsedItems ? e.data.collapsedItems : e.data.items;
      console.log(groupedRows)
      groupInfo.rowKeys = groupedRows.map(model => model.id);
      groupInfo.loaded = !e.data.isContinuationOnNextPage;
      groupInfo.isCollasped = true;
      //e.component.collapseRow(groupInfo.key);
    }
  }

  isGroupSelected(e) {
    const groupInfo = this.groupState[e.key.toString()];

    if(!groupInfo) return;

    let selectedRowCount = 0;
    for (let i = 0; i < groupInfo.rowKeys.length; i++) {
      if(this.selectedRowKeys.indexOf(groupInfo.rowKeys[i]) >= 0) {
        selectedRowCount++;
      }
      else if(selectedRowCount > 1) { break; }
    }

    return (selectedRowCount === groupInfo.rowKeys.length ? true : (selectedRowCount > 0 ? undefined : false));
  }

  toggleGroupRowSelection(isChecked, e) {

    if (this.rowSelectionChanging || isChecked === undefined) return;

    this.rowSelectionChanging = true;

    const groupedRowKeys = this.groupState[e.key.toString()].rowKeys;
    isChecked ? e.component.selectRows(groupedRowKeys, true) : e.component.deselectRows(groupedRowKeys);
    this.rowSelectionChanging = false;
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
    this.groupState[e.key.toString()].isCollasped = false;
  }

  onRowCollapsing(e) {
    this.groupState[e.key.toString()].isCollasped = true;
  }

  onContentReady(e) {
    console.log("onContentReady");


    for (const [key, groupInfo] of Object.entries(this.groupState)) {
      if (groupInfo.isCollasped) {
        if(e.component.isRowExpanded(groupInfo.key)) {
          console.log("row expanded, collapsing.." + groupInfo.key.toString())
          //e.component.collapseRow(groupInfo.key)
        }
      }
    }
  }

  formatPriceSummaryTotal(e) {
    return parseFloat(e.value).toFixed(2);
  }

  formatLaborSummaryTotal(e) {
    return parseFloat(e.value).toFixed(3);
  }
}
