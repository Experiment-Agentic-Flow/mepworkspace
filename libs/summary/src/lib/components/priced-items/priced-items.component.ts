import { Component, OnInit, ViewChild } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel, calculateTotalLabor, calculateTotalPrice } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { map, tap, distinctUntilChanged } from "rxjs/operators";
import { Observable } from "rxjs";

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit {
  public currentDate = Date.now();
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public dataSource$: Observable<DataSource>;
  public expandedGroups: string[][] = [];
  public currentFilter = { key: 'auto', name: 'Immediately' };
  
  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLabor(item), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item), 0))
    );

    this.dataSource$ = this.summaryFacade.pricedItems$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.map(pricedItem => new PricedItemViewModel(pricedItem)),
          key: 'id',
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );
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

  onSelectionChanged(e) {
    this.summaryFacade.updateSelectedPricedItems(e.selectedRowKeys);
  }

  get selectedPricedItems$() {

    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());

  }
  
}
