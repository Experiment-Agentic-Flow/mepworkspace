import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  Catalog,
  ContentProvider,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  WbsNode,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { EMPTY, Observable } from 'rxjs';
import { filter, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-favorites-takeoff',
  templateUrl: './favorites-takeoff.component.html',
  styleUrls: ['./favorites-takeoff.component.scss'],
})
export class FavoritesTakeoffComponent implements OnInit, OnDestroy {
  FAVORITES_PROVIDER_KEY = 'favorites';
  alive = true;
  isAddTakeoffBusy = false;
  estimateLineItem: EstimateLineItem;
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  featureWbs: boolean;
  isFeatureProWbsEnabled: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isManageWbsSliderOpened$: Observable<boolean>;
  userId: string = undefined;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  contentSearchOptions = new ContentSearchOptions();
  sizes$ = this.estimateTakeoffFacade.availableLineItemSizes$;
  isAssemblyItemSearchActive = false;
  isCustomizeAssemblyFeatureFlagEnabled$ = this.stateService.isCustomizeAssemblyEnabled$;
  isAssemblyDescriptionUniqueError$ = this.estimateTakeoffFacade.isAssemblyDescriptionUniqueError$;
  isfeatureProWbsEnabled$: Observable<boolean>;


  constructor(
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService
  ) {
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
  }

  ngOnInit() {
    this.contentSearchOptions.breadcrumbsEnabled = false;
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'takeoff.addTakeoffButton'
    );
    this.stateService.favoritesContentProviders$.pipe(take(1)).subscribe((providers) => {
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

    this.stateService.isFeatureProWbsEnabled$.pipe(take(1)).subscribe((isFeatureProWbsEnabled) => {
      this.isFeatureProWbsEnabled = isFeatureProWbsEnabled;
    });

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => (this.userId = userId));
    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
    this.isAssemblyDescriptionUniqueError$.pipe(takeWhile(() => this.alive)).subscribe((result) => {
      if (result) {
        this.isAddTakeoffBusy = false;
      }
    });
    this.isfeatureProWbsEnabled$ = this.stateService.isfeatureProWbsEnabled$;
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$
      .pipe(withLatestFrom(
        this.stateService.selectedEstimateId$,
        this.stateService.contentProviders$,
        this.stateService.selectedDrawing$
      ))
      .subscribe(([addedItem, selectedEstimateId, contentProviders, selectedDrawing]) => {
        const addedItemCasted = addedItem as any;
        this.isAddTakeoffBusy = true;
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);

        const creationConfig: EstimateLineItemCreationConfig = {
          itemId:
            addedItem.providerKey === this.FAVORITES_PROVIDER_KEY ? addedItemCasted.data.sourceId : addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: this.getContentProvider(addedItem, contentProviders),
          drawingId: selectedDrawing?.id ?? selectedEstimateId,
          drawingName: selectedDrawing?.name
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

  private getContentProvider(addedItem: any, contentProviders: ContentProvider[]): ContentProvider {
    if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
      switch (addedItem.data.source) {
        case Catalog.Assemblies:
          return contentProviders.find((provider) => provider.providerKey === 'assemblies');
        case Catalog.BuildingData:
          return contentProviders.find((provider) => provider.providerKey === 'building-data');
        case Catalog.ItemLibrary:
          return contentProviders.find((provider) => provider.providerKey === 'item-library');
        case Catalog.Luckins:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-uk');
        case Catalog.LuckinsIGH:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-igh');
        case Catalog.TopazNaElectrical:
          return contentProviders.find(
            (provider) =>
              provider.providerKey === 'topaz-electrical-us' || provider.providerKey === 'topaz-electrical-ca'
          );
      }
    } else {
      return contentProviders.find((provider) => provider.providerKey === addedItem.providerKey);
    }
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
    this.estimateTakeoffFacade.saveLineItem(
      eventObject.estimateItem as EstimateLineItem,
      eventObject.node as WbsNode,
      this.featureWbs
    );
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError(false);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  onSizeChanged(sizeId) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(sizeId);
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.updateAssemblyItem(assemblyItem);
  }

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.deleteAssemblyItem(assemblyItem);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchActive = true;
  }

  closeAssemblyItemSearch() {
    this.isAssemblyItemSearchActive = false;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
