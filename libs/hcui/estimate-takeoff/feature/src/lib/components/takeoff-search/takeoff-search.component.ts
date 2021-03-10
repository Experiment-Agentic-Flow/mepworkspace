import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemHelper, EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss'],
})
export class TakeoffSearchComponent implements OnInit, OnDestroy {
  alive = true;
  estimateLineItem: EstimateLineItem;

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  selectedAssemblyItems$ = this.estimateTakeoffFacade.selectedAssemblyItems$;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService,
    private estimateLineItemHelper: EstimateLineItemHelper,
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
        this.estimateLineItemService.createEstimateLineItemFromCatalog(
          addedItem.data.id,
          selectedEstimateId,
          contentProviders.find(provider => provider.providerKey === addedItem.providerKey),
        );
      });

    this.selectedEstimateLineItem$.pipe(takeWhile(() => this.alive)).subscribe((selectedItem) => {
      if (selectedItem) {
        this.estimateLineItem = selectedItem;
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
      }
    });

    this.stateService.featureWBS$.pipe(takeWhile(() => this.alive)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
      }
    });
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateLineItemHelper.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
