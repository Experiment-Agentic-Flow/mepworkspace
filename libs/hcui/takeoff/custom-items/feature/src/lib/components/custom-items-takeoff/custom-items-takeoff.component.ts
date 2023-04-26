import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import DataSource from 'devextreme/data/data_source';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { RequestOptions, TakeoffCustomItemsFacade, CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { filter, takeWhile } from 'rxjs/operators';
import { FilterOptions } from 'libs/hcui/takeoff/custom-items/data-access/src/lib/models/filter-options';
import { BehaviorSubject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-custom-items-takeoff',
  templateUrl: './custom-items-takeoff.component.html',
  styleUrls: ['./custom-items-takeoff.component.scss'],
})
export class CustomItemsTakeoffComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  isAlive = true;
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);
  @Input() gridStoreKey = 'custom-item-grid';

  constructor(private stateService: StateService, private takeoffCustomItemsFacade: TakeoffCustomItemsFacade,
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    ) {}

  ngOnInit(): void {
    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.isAlive)).subscribe((selectedEstimateId) => {
      const filter: FilterOptions = {
        estimateId: selectedEstimateId,
        catalog: Catalog.Custom,
      };

      const requestOptions: RequestOptions = {
        filterOptions: filter,
      };
      
      this.itemsDataSource = this.customItemDataSourceBuilderService.getDataSourceConfigurationNew(this.itemsDataSource, requestOptions);
      this.selectedEstimateId = selectedEstimateId;

      //this.takeoffCustomItemsFacade.getDataSourceConfiguration(this.itemsDataSource, requestOptions);
    });

    // this.takeoffCustomItemsFacade.dataSourceConfiguration$
    //   .pipe(
    //     takeWhile(() => this.isAlive),
    //     filter((dataSourceConfiguration) => dataSourceConfiguration != null && dataSourceConfiguration != undefined)
    //   )
    //   .subscribe((dataSourceConfiguration) => {
    //     debugger;
    //     this.itemsDataSource = dataSourceConfiguration;
    //   });
  }

  onCreateCustomItemClicked() {}

  onCustomItemSelected(item: EstimateLineItem) {}

  onCustomItemGridReplaceRowClicked(item: EstimateLineItem) {}

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
