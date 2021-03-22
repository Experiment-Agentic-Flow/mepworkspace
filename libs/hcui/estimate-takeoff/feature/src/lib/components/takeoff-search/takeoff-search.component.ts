import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, EMPTY, Observable } from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';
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
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe((providers) => {
      providers.forEach((provider) => {
        this.contentSearchService.addSearchProvider(provider.contentSearchConfig);
      });
    });
    this.contentSearchService.options.persistSearchState = true;

    combineLatest([
      this.stateService.selectedEstimateId$,
      this.stateService.contentProviders$,
      this.contentSearchService.events.searchItemAdded$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, contentProviders, addedItem]) => {
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
        this.isAddTakeoffBusy = true;
        this.estimateLineItemService.createEstimateLineItemFromCatalog(
          addedItem.data.id,
          selectedEstimateId,
          contentProviders.find(provider => provider.providerKey === addedItem.providerKey),
        );
      });

    this.selectedEstimateLineItem$.pipe(takeWhile(() => this.alive)).subscribe((selectedItem) => {
      if (selectedItem) {
        this.isAddTakeoffBusy = false;
        this.estimateLineItem = selectedItem;
        
      }
    });

    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
      } else {
        this.wbsNodes$ = EMPTY;
      }
    });
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isAddTakeoffBusy = true;
    this.stateService.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
