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
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  isAlive = true;
  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;

  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  currencySymbol$: Observable<string>;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedEstimateId: string;

  selectedCustomItem: EstimateLineItem;
  viewType$ = this.stateService.contentViewType$;
  isTakeoffItemSliderOpened = false;
  isCreateCustomItemSliderOpened = false;
  shouldDeselectRow = new BehaviorSubject(false);
  isCustomFormSubmitted = false;
  selectedWbsNode$: Observable<WbsNode>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  isManageWbsSliderOpened$: Observable<boolean>;
  activeDrawing = null;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isLineItemDescriptionUniqueError$: Observable<boolean>;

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
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(this.itemsDataSource, requestOptions);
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

    this.estimateTakeoffFacade.isLineItemCreated$.pipe(takeWhile(() => this.isAlive)).subscribe((isItemCreated) => {
      //only when a custom item is created reload the grid, clear the form and stop the spinner
      if (isItemCreated) {
        if (this.isCustomFormSubmitted) {
          this.itemsDataSource.reload();
        }

        this.estimateItemService.updateCustomItemSubmittedSource(true);
        this.estimateItemService.updateCustomItemSpinnerSource(false);
        this.isCreateCustomItemSliderOpened = false;
        this.isTakeoffItemSliderOpened = false;
        this.shouldDeselectRow.next(true);
      }
    });

    this.estimateTakeoffFacade.isLineItemError$.pipe(takeWhile(() => this.isAlive)).subscribe((isEstimateItemError) => {
      // only for a custom item, in case of error stop the spinner and do not clear the form
      if (isEstimateItemError) {
        this.estimateItemService.updateCustomItemSubmittedSource(false);
        this.estimateItemService.updateCustomItemSpinnerSource(false);
      }
    });

    this.isLineItemDescriptionUniqueError$ = this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$;
    this.isCustomItemSubmitted$ = this.estimateItemService.isCustomItemSubmitted$;
    this.isCustomItemSpinnerVisible$ = this.estimateItemService.isCustomItemSpinnerVisible$;
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;
    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateItemService.updateCustomItemSpinnerSource(true);
    const estimateLineItem: EstimateLineItem = eventObject.estimateItem as EstimateLineItem;
    estimateLineItem.drawingId = this.activeDrawing == undefined ? this.selectedEstimateId : this.activeDrawing.id;
    estimateLineItem.drawingName = this.activeDrawing?.name;
    this.stateService.addEstimateItem(estimateLineItem, eventObject.node as WbsNode);
    this.isCustomFormSubmitted = true;
  }

  onAddTakeoffItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateItemService.updateCustomItemSpinnerSource(true);
    this.isCustomFormSubmitted = false;
    const estimateTakeoffItem: EstimateLineItem = {
      id: null,
      catalog: null,
      catalogNumber: null,
      itemDescription: null,
      discountMultiplier: null,
      estimateId: null,
      itemId: null,
      itemType: null,
      labor: null,
      laborTotal: null,
      manufacturer: null,
      material: null,
      measureType: null,
      netPrice: null,
      priceLaborUnit: null,
      priceLaborUnitDisplayValue: null,
      priceTotal: null,
      sizeString: null,
      sizes: null,
      unitPrice: null,
      quantity: null,
      wbsMetadata: null,
      isAssembly: false,
    };

    const estimateLineItem: EstimateLineItem = eventObject.estimateItem;
    const node: WbsNode = eventObject.node;

    Object.keys(estimateTakeoffItem).forEach((key) => (estimateTakeoffItem[key] = estimateLineItem[key]));
    //id must be reset for the newly created custom-item
    estimateTakeoffItem.id = null;
    estimateTakeoffItem.drawingId = this.activeDrawing == undefined ? this.selectedEstimateId : this.activeDrawing.id;
    estimateTakeoffItem.drawingName = this.activeDrawing?.name;

    this.stateService.addEstimateItem(estimateTakeoffItem, node);
  }

  onCustomItemSelected(rowEventObject) {
    this.isTakeoffItemSliderOpened = true;
    this.selectedCustomItem = rowEventObject;
    this.selectedCustomItem.quantity = null;
    this.selectedCustomItem.priceTotal = 0;
    this.selectedCustomItem.laborTotal = 0;
    this.selectedCustomItem.wbsMetadata = null;
    this.toggleManageWbsSlider(false);
  }

  onAddTakeoffMeasureTypeChanged(measureType) {
    this.selectedCustomItem.measureType = measureType;
  }

  onAddTakeoffQuantityChanged(quantity) {
    this.selectedCustomItem.quantity = quantity;
  }

  onAddTakeoffQuantityCleared() {
    this.selectedCustomItem.quantity = 0;
  }

  onCancelForm() {
    this.isCreateCustomItemSliderOpened = false;
    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  onCreateCustomItem() {
    this.isCreateCustomItemSliderOpened = true;
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.toggleManageWbsSlider(false);
  }
}
