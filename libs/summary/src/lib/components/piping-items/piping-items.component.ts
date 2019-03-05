import { Component, OnInit, Input } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PipingItemViewModel } from "../../models/piping-item.view-model";
import { PipingItem } from "../../models/piping-item.model";

@Component({
  selector: 'mep-piping-items',
  templateUrl: './piping-items.component.html',
})
export class PipingItemsComponent implements OnInit {

  
  public dataSource;
  
  constructor(private summaryFacade: SummaryFacade) { 

  }
  
  ngOnInit() {
    
    this.summaryFacade.pipingItems$.subscribe((data) => {
      
      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.map(pipingItem => new PipingItemViewModel(pipingItem)),
            key: 'id',
            onUpdating: (key,update)=>this.dataSourceUpdating(key,update)
          })
      });
      this.dataSource.load().done(() => { });
    });
  }

  
  dataSourceUpdating(key: string, update: Partial<Pick<PipingItem,'netPrice' | 'discountMultiplier'>>) {
        
    switch (Object.keys(update)[0]) {
      case 'discountMultiplier':
        {
          this.summaryFacade.updatePipingItemDiscountMultiplier(key, Object.values(update)[0]);
          break;
        }
      case 'netPrice':
        {
          this.summaryFacade.updatePipingItemNetPrice(key,Object.values(update)[0]);
        }
    }
  }

}