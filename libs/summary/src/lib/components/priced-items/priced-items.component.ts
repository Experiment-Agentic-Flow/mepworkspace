import { Component, OnInit, ViewChild } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['./priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit {

  dataSource;
  currentDate = Date.now();
  expandedGroups : string[][] = [];
  currentFilter = { key: 'auto', name: 'Immediately' };
  groupSelectedState : { [key: string] : boolean } = { };
  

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
    console.dir(e);

    if(e.fullName === "columns[1].groupIndex" && e.value === -1) {
      //ungrouped
    }
  }

  isGroupSelected(groupName: string) {
    return this.groupSelectedState[groupName] ? true : false;
  }

  toggleGroupRowSelection(isChecked, cell) {
    const groupedItems: PricedItemViewModel[] = cell.data.collapsedItems ? cell.data.collapsedItems : cell.data.items;
    const groupedKeys = groupedItems.map(model => model.id);

    this.groupSelectedState[cell.value] = isChecked;
    isChecked ? cell.component.selectRows(groupedKeys, true) : cell.component.deselectRows(groupedKeys);
  }

  onSelectionChanged(e) {
    console.dir(e);

    if(e.currentSelectedRowsKeys.length > 0) {

    }
    else {

    }
    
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

  onRowExpanding(e: { key: string[]}) {
    const index = this.expandedGroups.findIndex(key => key.toString() === e.key.toString());
    if(index === -1) {
      this.expandedGroups.push(e.key)
    }
  }

  onRowCollapsing(e) {
    const index = this.expandedGroups.findIndex(key => key.toString() === e.key.toString());
    this.expandedGroups.splice(index, 1);
  }

  onContentReady(e) {
    this.expandedGroups.forEach(groupKeys => {
        e.component.expandRow(groupKeys)
    });
  }

  formatPriceSummaryTotal(e) {
    return parseFloat(e.value).toFixed(2);
  }

  formatLaborSummaryTotal(e) {
    return parseFloat(e.value).toFixed(3);
  }
}
