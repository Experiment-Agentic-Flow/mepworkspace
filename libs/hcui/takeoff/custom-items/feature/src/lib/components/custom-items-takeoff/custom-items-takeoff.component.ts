import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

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
  isDisplayCreateCustomItemPanel$: Observable<boolean>;
  isDisplayTakeoffCustomItemPanel$: Observable<boolean>;

  constructor(
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.itemsDataSource = this.customItemDataSourceBuilderService.getDataSourceConfiguration(this.itemsDataSource);

    this.isDisplayTakeoffCustomItemPanel$ = this.customItemsTakeoffFacade.isDisplayTakeoffCustomItemPanel$;
    this.isDisplayCreateCustomItemPanel$ = this.customItemsTakeoffFacade.isDisplayCreateCustomItemPanel$;
  }

  onTakeoffContentSelected(item: EstimateLineItem) {
    this.customItemsTakeoffFacade.takeoffContentSelected(item);
  }

  onCreateCustomItem() {
    const item = {
      catalog: Catalog.Custom,
      itemId: '',
      itemDescription: '',
      catalogNumber: '',
    } as EstimateLineItem;

    this.customItemsTakeoffFacade.createCustomItem(item);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
