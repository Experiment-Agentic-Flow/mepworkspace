import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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

  constructor(
    private stateService: StateService,
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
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

      this.itemsDataSource = this.customItemDataSourceBuilderService.getDataSourceConfiguration(
        this.itemsDataSource,
        requestOptions
      );
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  onCustomItemSelected(item: EstimateLineItem) {
    this.customItemsTakeoffFacade.takeoffSelectedCustomItem(item.catalog, item.itemId);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
