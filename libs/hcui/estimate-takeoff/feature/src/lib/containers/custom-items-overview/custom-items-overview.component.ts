import { BehaviorSubject } from 'rxjs';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  RequestOptions,
  EstimateLineItemService,
  FilterOptions,
  EstimateTakeoffFacade,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  activeDrawing = null;
  itemsDataSource: DataSource;
  isAlive = true;
  isCustomItemSubmitted: boolean;
  isTakeoffCreateCustomItemSliderOpened = false;
  isTakeoffItemSliderOpened = false;
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: Catalog.Custom,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: filter,
        };
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(
          this.itemsDataSource,
          requestOptions
        );
        this.selectedEstimateId = selectedEstimateId;
      });

    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));

    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  }

  onBeforeTakeoffCreateItemCommitted(customItem: EstimateLineItem) {
    customItem.drawingId = this.activeDrawing?.id ?? this.selectedEstimateId;
    customItem.drawingName = this.activeDrawing?.name;
  }

  onTakeoffCreateItemCommitted() {
    this.itemsDataSource.reload()
  }

  onTakeoffCreateItemCancelled() {
    this.shouldDeselectRow.next(true);
  }

  onCreateCustomItemClicked() {
    this.isTakeoffCreateCustomItemSliderOpened = true;
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
  }

  onTakeoffItemCancelled() {
    this.shouldDeselectRow.next(true);
  }

  onCustomItemSelected(rowEventObject: EstimateLineItem) {
    this.isTakeoffItemSliderOpened = true;
    this.estimateTakeoffFacade.setSelectedLineItem({
      ...rowEventObject,
      drawingId: this.activeDrawing?.id ?? this.selectedEstimateId,
      drawingName: this.activeDrawing?.name,
      id: null,
      quantity: null,
      priceTotal: 0,
      laborTotal: 0,
      wbsMetadata: null,
    });
  }

  onTakeoffItemOpenChange(isOpen) {
    if(!isOpen) {
      this.shouldDeselectRow.next(true);
    }
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.toggleManageWbsSlider(false);
  } 
}
