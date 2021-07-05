import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem, EstimateLineItemCreationConfig, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, EMPTY, Observable } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss'],
})
export class TakeoffSearchComponent implements OnInit, OnDestroy {
  alive = true;
  isAddTakeoffBusy = false;
  estimateLineItem: EstimateLineItem;
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  isManageWbsSliderOpened$: Observable<boolean>;
  userId: string = undefined;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  sizes$ = this.estimateTakeoffFacade.availableLineItemSizes$;
  isCustomizeAssemblyFeatureFlagEnabled$: Observable<boolean>;
  activeDrawing = null;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService
  ) {
    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
  }

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchService.addSearchProviders(providers.map((p) => p.contentSearchConfig));
    });

    combineLatest([
      this.stateService.selectedEstimateId$,
      this.stateService.contentProviders$,
      this.contentSearchService.events.searchItemAdded$,
      this.stateService.selectedDrawing$
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, contentProviders, addedItem, selectedDrawing]) => {
        this.activeDrawing = selectedDrawing;
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
        this.isAddTakeoffBusy = true;
        const creationConfig: EstimateLineItemCreationConfig = {
          itemId: addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: contentProviders.find((provider) => provider.providerKey === addedItem.providerKey),

          // If activeDrawing it's undefined it means that the current drawing is "No drawing"
          // "No drawing" drawing has the same id with the estimate id (check loadDrawings$ effect)
          drawingId: this.activeDrawing == undefined ? selectedEstimateId : this.activeDrawing.id,
          drawingName: this.activeDrawing?.name
        };
        this.estimateLineItemService.createEstimateLineItemFromCatalog(creationConfig);
      });

    this.selectedEstimateLineItem$
      .pipe(
        takeWhile(() => this.alive),
        filter((selectedItem) => !!selectedItem)
      )
      .subscribe((selectedItem) => {
        this.isAddTakeoffBusy = false;
        this.estimateLineItem = selectedItem;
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

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => (this.userId = userId));
    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;
    this.isCustomizeAssemblyFeatureFlagEnabled$ = this.stateService.isCustomizeAssemblyEnabled$;

    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  }

  onEstimateLineItemQuantityChanged(quantity: number) {
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isAddTakeoffBusy = true;
    this.stateService.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.clearSelectedLineItem();
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  onSizeChanged(size: string) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(size);
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.updateAssemblyItem(assemblyItem);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
