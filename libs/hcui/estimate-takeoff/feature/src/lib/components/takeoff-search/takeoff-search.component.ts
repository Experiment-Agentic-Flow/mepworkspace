import { Observable } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { AssemblyItemDetails, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, from, of } from 'rxjs';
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
  // assemblyItemsDetails$: Observable<AssemblyItemDetails[]>;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    const options = this.contentSearchService.options;
    debugger
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe((providers) => {
      providers.forEach((provider) => {
        debugger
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
        debugger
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

    // this.assemblyItemsDetails$ = of( [
    //   { itemDescription: 'desc123', total: 4, quantity: 2 },
    //   { itemDescription: 'desc342', total: 4, quantity: 2 },
    //   { itemDescription: 'desc453', total: 4, quantity: 2 },
    //   { itemDescription: 'desc123', total: 4, quantity: 7 },
    //   { itemDescription: 'desc865', total: 4, quantity: 8 },
    //   { itemDescription: 'descfgd', total: 4, quantity: 2 },
    //   { itemDescription: 'desc231', total: 4, quantity: 9 },
    //   { itemDescription: 'desc756', total: 4, quantity: 2 },
    //   { itemDescription: 'descdsa', total: 4, quantity: 6 },
    //   { itemDescription: 'desc123', total: 4, quantity: 3 },
    // ]);
  }

  onEstimateLineItemSubmitted(estimateLineItem: EstimateLineItem) {
    this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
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
