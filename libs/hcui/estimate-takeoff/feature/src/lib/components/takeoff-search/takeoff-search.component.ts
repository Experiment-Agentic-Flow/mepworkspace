import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem, EstimateLineItemCreationConfig, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { PriceAndLaborService } from 'libs/hcui/estimate-takeoff/data-access/src/lib/services/price-and-labor.service';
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

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.selectedEstimateLineItem$;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isFeatureBaseManageWBS$: Observable<boolean>;
  isManageWbsSliderOpened$: Observable<boolean>;
  userId: string = undefined;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService,
    private priceAndLaborService: PriceAndLaborService
  ) {
    this.isFeatureBaseManageWBS$ = this.stateService.isFeatureBaseManageWBS$;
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
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, contentProviders, addedItem]) => {
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
        this.isAddTakeoffBusy = true;
        const creationConfig: EstimateLineItemCreationConfig = {
          itemId: addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: contentProviders.find(provider => provider.providerKey === addedItem.providerKey)
        }
        this.estimateLineItemService.createEstimateLineItemFromCatalog(creationConfig);
      });

    this.selectedEstimateLineItem$
      .pipe(
        takeWhile(() => this.alive),
        /*HON-8259 As we show spinner removed condition in html.
        As per this change quantity measure type by default its auto selecting count in which
        assigning measure type in selected item eventhough not selected any item search results */
        filter((selectedItem) => !!selectedItem?.itemId)
      )
      .subscribe((selectedItem) => {
        if (selectedItem) {
          this.isAddTakeoffBusy = false;
          this.estimateLineItem = selectedItem;
        }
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

    this.stateService.userId$.pipe(
      take(1),
    ).subscribe(userId => this.userId = userId);
  }

  onEstimateLineItemQuantityChanged(quantity: number) {
    this.estimateTakeoffFacade.takeoffQuantityChanged(quantity);
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isAddTakeoffBusy = true;
    this.stateService.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.clearSelectedEstimateLineItem();
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  calculatePriceLaborTotal(event: PriceLaborQuantity) {
    this.priceAndLaborService
      .calculateTotalPriceLabor(event.price.price, event.labor.labor, event.quantity, event.priceLaborUnit)
      .subscribe((item) => {
        this.estimateLineItem.priceTotal =item.totalPrice;
        this.estimateLineItem.laborTotal =item.totalLabor;
        this.estimateLineItem ={...this.estimateLineItem};
      });
  }
  ngOnDestroy(): void {
    this.alive = false;
  }
}
