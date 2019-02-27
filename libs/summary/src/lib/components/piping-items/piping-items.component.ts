import { Component, OnInit, Input } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PipingItemViewModel } from "../../models/piping-item.view-model";
import { Store } from "@ngrx/store";
import { SummaryState } from "@hcworkspace/summary";
import { UpdatablePipingItemProperties } from "../../+state/summary.reducer";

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
            data: data.map(pipingItem=> new PipingItemViewModel(pipingItem)), key: 'id',
            onUpdating: (key,values)=>this.dataSourceUpdating(key,values)
          })
      });
      this.dataSource.load().done(() => { });
    });
  }

  dataSourceUpdating(key, values) {
    this.summaryFacade.updatePipingItem(key, Object.keys(values)[0] as UpdatablePipingItemProperties, Object.values(values)[0]);
  }

}