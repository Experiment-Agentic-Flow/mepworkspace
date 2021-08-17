import { Component, OnInit, OnDestroy, isDevMode } from '@angular/core';
import { EstimateLineItem, EstimateLineItemCreationConfig, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { EMPTY, Observable } from 'rxjs';
import { filter, pairwise, take, takeWhile, withLatestFrom } from 'rxjs/operators';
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
  contentSearchOptions = new ContentSearchOptions();
  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  featureWbs: boolean;
  featureCustomizeAssembly: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isManageWbsSliderOpened$: Observable<boolean>;
  userId: string = undefined;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  sizes$ = this.estimateTakeoffFacade.availableLineItemSizes$;
  isCustomizeAssemblyFeatureFlagEnabled$: Observable<boolean>;
  isAssemblyItemSearchActive = false;
  isAssemblyDescriptionUniqueError$ = this.estimateTakeoffFacade.isAssemblyDescriptionUniqueError$;

  constructor(
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService
  ) {
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$
      .pipe(
        withLatestFrom(
          this.stateService.selectedEstimateId$,
          this.stateService.contentProviders$,
          this.stateService.selectedDrawing$
        )
      )
      .subscribe(([addedItem, selectedEstimateId, contentProviders, selectedDrawing]) => {
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
        this.isAddTakeoffBusy = true;
        const creationConfig: EstimateLineItemCreationConfig = {
          itemId: addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: contentProviders.find((provider) => provider.providerKey === addedItem.providerKey),

          // If active / selected drawing is undefined it means that the current drawing is "No drawing"
          // "No drawing" drawing has the same id with the estimate id (check loadDrawings$ effect)
          drawingId: selectedDrawing == undefined ? selectedEstimateId : selectedDrawing.id,
          drawingName: selectedDrawing?.name,
        };
        this.estimateLineItemService.createEstimateLineItemFromCatalog(creationConfig);
        // Once duplicate custom assembly/item description error occured in takeoff slider. dont close the slider
        // Navigate to estimates. Click another estimate and takeoff assembly
        // Duplicate description error show as default.
        // Need to reset description error on opening add takeoff slider. 
        // Will create tech debt to remove this  
        this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
        this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
      });
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'takeoff.addTakeoffButton'
    );
    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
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

    this.isSliderOpened$
      .pipe(
        takeWhile(() => this.alive),
        pairwise(),
        filter((wasOpen, isOpen) => wasOpen && !isOpen)
      )
      .subscribe(() => {
        this.contentSearchOptions.api?.clearSelectedResults();
      });

    this.isAssemblyDescriptionUniqueError$.pipe(
      takeWhile(() => this.alive)
    )
    .subscribe(result => {
      if (result) {
        this.isAddTakeoffBusy = false;
      }
    });
  }

  onEstimateLineItemDescriptionChanged(description: string) {
    this.estimateTakeoffFacade.updateSelectedLineItemDescription(description);
  }

  onEstimateLineItemQuantityChanged(quantity: number) {
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isAddTakeoffBusy = true;
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
    this.estimateTakeoffFacade.saveLineItem(eventObject.estimateItem, eventObject.node as WbsNode, this.featureWbs);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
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

  onAddAssemblyItemClicked() {
    if(isDevMode()) console.log("add assembly item clicked");
    this.isAssemblyItemSearchActive = true;
  }

  closeAssemblyItemSearch() {
    this.isAssemblyItemSearchActive = false;
  }

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.deleteAssemblyItem(assemblyItem);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
