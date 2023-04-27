import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  CustomItemDataSourceBuilderService,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-items-takeoff',
  templateUrl: './custom-items-takeoff.component.html',
  styleUrls: ['./custom-items-takeoff.component.scss'],
})
export class CustomItemsTakeoffComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  private unsubscribe$ = new Subject();
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);
  @Input() gridStoreKey = 'custom-item-grid';

  constructor(
    private stateService: StateService,
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService
  ) {}

  ngOnInit(): void {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
