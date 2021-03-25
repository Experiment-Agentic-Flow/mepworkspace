import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/shared/ui';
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
  @ViewChild('takeoffItemSlider') takeoffItemSlider: TakeoffAddItemComponent;
  alive = true;
  isAddTakeoffBusy = false;
  estimateLineItem: EstimateLineItem;

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  lastEstimateIdUsed: string;
  lastUsedNode: WbsNode;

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
    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(take(1)).subscribe(providers => {
      this.contentSearchService.addSearchProviders(providers.map(p => p.contentSearchConfig));
    });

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
        this.isAddTakeoffBusy = false;
        this.estimateLineItem = selectedItem;
        if( this.lastEstimateIdUsed !== this.estimateLineItem.estimateId) {
          this.lastUsedNode = null;
          setTimeout(() => {
            this.takeoffItemSlider.lastUsedNode = this.lastUsedNode;
          });
        }
        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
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

    this.stateService.lastUsedNode$.pipe(takeWhile(() => this.alive)).subscribe((lastUsedNode) => {
      this.lastUsedNode = lastUsedNode;
      // if( this.lastEstimateIdUsed !== this.estimateLineItem?.estimateId) {
      //   this.lastUsedNode = null;
      // }
      setTimeout(() => {
        this.takeoffItemSlider.lastUsedNode = this.lastUsedNode;
      });
    });

    this.stateService.lastEstimateIdUsed$.pipe(takeWhile(() => this.alive)).subscribe((lastEstimateIdUsed) => {
      this.lastEstimateIdUsed = lastEstimateIdUsed;
    });
  }

  onEstimateLineItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isAddTakeoffBusy = true;
    const node = eventObject.node as WbsNode;
    const estimateLineItem = eventObject.estimateItem as EstimateLineItem;
    this.stateService.addEstimateItem(estimateLineItem, node);

    if(estimateLineItem.estimateId !== this.lastEstimateIdUsed){
      this.lastEstimateIdUsed = estimateLineItem.estimateId;
      this.stateService.setLastEstimateIdUsed(this.lastEstimateIdUsed);
    }
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
