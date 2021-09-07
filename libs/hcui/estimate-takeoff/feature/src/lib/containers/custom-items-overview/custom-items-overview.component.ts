import { BehaviorSubject, EMPTY } from 'rxjs';
import { Catalog, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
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
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  activeDrawing = null;
  featureWbs: boolean;
  isFeatureProWbsEnabled: boolean;
  itemsDataSource: DataSource;
  isAlive = true;
  isCustomItemSubmitted: boolean;
  isCustomItemSpinnerVisible: boolean;
  isCreateCustomItemSliderOpened = false;
  isTakeoffItemSliderOpened = false;
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);

  //Observables
  currencySymbol$: Observable<string>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  isEUContent$: Observable<boolean>;
  isManageWbsSliderOpened$: Observable<boolean>;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isLineItemDescriptionUniqueError$: Observable<boolean>;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  isSwissRegion$: Observable<boolean>;
  selectedWbsNode$: Observable<WbsNode>;
  wbsNodes$: Observable<WbsNode[]>;
  isfeatureProWbsEnabled$: Observable<boolean>;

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

    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
        this.selectedWbsNode$ = this.stateService.lastUsedNode$;
      } else {
        this.wbsNodes$ = EMPTY;
        this.selectedWbsNode$ = EMPTY;
      }
    });

    this.stateService.isFeatureProWbsEnabled$.pipe(take(1)).subscribe((isFeatureProWbsEnabled) => {
      this.isFeatureProWbsEnabled = isFeatureProWbsEnabled;
    });

    this.estimateTakeoffFacade.isLineItemCreated$
      .pipe(
        takeWhile(() => this.isAlive),
        filter((isLineItemCreated) => isLineItemCreated)
      )
      .subscribe(() => {
        //only when a custom item is created reload the grid, clear the form and stop the spinner
        this.itemsDataSource.reload();
        this.isCustomItemSubmitted = true;
        this.isCustomItemSpinnerVisible = false;
        this.isCreateCustomItemSliderOpened = false;
        this.shouldDeselectRow.next(true);
      });

    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        takeWhile(() => this.isAlive),
        filter((isLineItemError) => isLineItemError)
      )
      .subscribe(() => {
        // only for a custom item, in case of error stop the spinner and do not clear the form
        this.isCustomItemSubmitted = false;
        this.isCustomItemSpinnerVisible = false;
      });

    this.isLineItemDescriptionUniqueError$ = this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$;
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;
    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
    this.isfeatureProWbsEnabled$ = this.stateService.isfeatureProWbsEnabled$;
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isCustomItemSpinnerVisible = true;
    const estimateLineItem: EstimateLineItem = eventObject.estimateItem as EstimateLineItem;
    estimateLineItem.drawingId = this.activeDrawing?.id ?? this.selectedEstimateId;
    estimateLineItem.drawingName = this.activeDrawing?.name;
    this.estimateTakeoffFacade.saveLineItem(estimateLineItem, eventObject.node as WbsNode, this.featureWbs);
  }

  onCreateCustomItemCancelled() {
    this.isCreateCustomItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  onCreateCustomItem() {
    this.isCreateCustomItemSliderOpened = true;
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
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

  onTakeoffCustomItemCancelled() {
    this.shouldDeselectRow.next(true);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.toggleManageWbsSlider(false);
  }
}
