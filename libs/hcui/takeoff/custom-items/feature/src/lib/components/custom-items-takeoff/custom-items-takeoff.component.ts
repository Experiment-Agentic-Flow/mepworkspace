import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Subject } from 'rxjs';

@Component({
  selector: 'mep-custom-items-takeoff',
  templateUrl: './custom-items-takeoff.component.html',
  styleUrls: ['./custom-items-takeoff.component.scss'],
})
export class CustomItemsTakeoffComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  private unsubscribe$ = new Subject();
  shouldDeselectRow = new BehaviorSubject(false);
  @Input() gridStoreKey = 'custom-item-grid';

  constructor(
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.itemsDataSource = this.customItemDataSourceBuilderService.getDataSourceConfiguration(this.itemsDataSource);
  }

  onTakeoffContentSelected(item: EstimateLineItem) {
    this.customItemsTakeoffFacade.takeoffContentSelected(item);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
