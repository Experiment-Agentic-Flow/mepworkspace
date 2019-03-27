import { Component, OnInit, ViewChild } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel, calculateTotalLabor, calculateTotalPrice } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit {
  public dataSource;
  public currentDate = Date.now();
  public expandedGroups = [];
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLabor(item), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item), 0))
    );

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
    e.component.columnOption("priceUnit", "visible", true);
  };

  onExported(e) {
    e.component.columnOption("priceUnit", "visible", false);
    e.component.endUpdate();
  }

  onRowExpanding(e: { key: string[]}) {

    e.key.forEach((key) => {
      const index = this.expandedGroups.indexOf(key);
      if(index === -1) {
        this.expandedGroups.push(key);
      }
    });
  }

  onRowCollapsing(e) {
    const index = this.expandedGroups.indexOf(e.key[0]);
    this.expandedGroups.splice(index, 1);
  }

  onContentReady(e) {
    this.expandedGroups.forEach(key => { 
      e.component.expandRow([key])
    });
  }

  formatPriceSummaryTotal(e) {
    return parseFloat(e.value).toFixed(2);
  }

  formatLaborSummaryTotal(e) {
    return parseFloat(e.value).toFixed(3);
  }
}
