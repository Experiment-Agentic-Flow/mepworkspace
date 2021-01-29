import { FilterOptions } from './../../../../../data-access/src/lib/models/filterOptions';
import { Component, OnInit } from '@angular/core';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss']
})
export class CustomItemsOverviewComponent implements OnInit {

  itemsDataSource: DataSource;
  isAlive = true;
  filter: FilterOptions;
  isNgOnInit = false;
  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService
  ) { }

  ngOnInit() {
    this.isNgOnInit = true;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$, this.stateService.isItemAdded$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken, isItemAdded]) => {
        this.filter = {
          estimateId: selectedEstimateId,
          catalog: 'Custom'
        }
        if(isItemAdded || this.isNgOnInit){
          this.itemsDataSource = this.estimateLineItemService.loadTakeoff(this.itemsDataSource, accessToken, this.filter);
        }
      });

      // this.stateService.isItemAdded$.pipe(takeWhile(() => this.isAlive)).subscribe(isItemAdded => {
      //   if (isItemAdded) {
      //   }
      // });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

}
