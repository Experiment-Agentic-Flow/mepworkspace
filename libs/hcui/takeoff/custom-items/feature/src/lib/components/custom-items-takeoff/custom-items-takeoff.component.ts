import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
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
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });

    this.itemsDataSource = this.customItemDataSourceBuilderService.getDataSourceConfiguration(this.itemsDataSource);
  }

  onCustomItemSelected(item: EstimateLineItem) {
    this.customItemsTakeoffFacade.customItemSelected(item.catalog, item.itemId);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
