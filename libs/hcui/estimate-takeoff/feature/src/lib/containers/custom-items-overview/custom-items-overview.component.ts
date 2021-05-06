import { BehaviorSubject, EMPTY } from 'rxjs';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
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
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { PriceAndLaborService } from 'libs/hcui/estimate-takeoff/data-access/src/lib/services/price-and-labor.service';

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
  shouldDeselectRow = new BehaviorSubject(false);
  isCustomFormSubmitted = false;
  selectedWbsNode$: Observable<WbsNode>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  isManageWbsSliderOpened$: Observable<boolean>;
  priceLaborTotal: PriceLaborQuantity;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private priceAndLaborService: PriceAndLaborService
  ) {}

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: 'Custom',
        };
        const requestOptions: RequestOptions = {
          filterOptions: filter,
          distinctBy: 'ItemId',
        };
        this.itemsDataSource = this.estimateItemService.loadItems(this.itemsDataSource, accessToken, requestOptions);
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

    this.estimateTakeoffFacade.isEstimateItemCreated$.pipe(takeWhile(() => this.isAlive)).subscribe((isItemCreated) => {
      //only when a custom item is created reload the grid, clear the form and stop the spinner
      if (isItemCreated && this.isCustomFormSubmitted) {
        this.itemsDataSource.reload();
        this.estimateItemService.updateCustomItemSubmittedSource(true);
        this.estimateItemService.updateCustomItemSpinnerSource(false);
      }
    });

    this.estimateTakeoffFacade.isEstimateItemError$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isEstimateItemError) => {
        // only for a custom item, in case of error stop the spinner and do not clear the form
        if (isEstimateItemError && this.isCustomFormSubmitted) {
          this.estimateItemService.updateCustomItemSubmittedSource(false);
          this.estimateItemService.updateCustomItemSpinnerSource(false);
        }
      });

    this.isCustomItemSubmitted$ = this.estimateItemService.isCustomItemSubmitted$;
    this.isCustomItemSpinnerVisible$ = this.estimateItemService.isCustomItemSpinnerVisible$;
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateItemService.updateCustomItemSpinnerSource(true);
    this.stateService.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
    this.isCustomFormSubmitted = true;
  }

  onAddTakeoffItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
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

    this.stateService.addEstimateItem(estimateTakeoffItem, node);

    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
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

  onCancelForm() {
    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  calculateTotalPriceLabor(event: PriceLaborQuantity) {
    this.priceAndLaborService
      .calculateTotalPriceLabor(event.price.price, event.labor.labor, event.quantity, event.priceLaborUnit)
      .subscribe((item) => {
        this.priceLaborTotal = event;
        this.priceLaborTotal.price.totalPrice = item.totalPrice;
        this.priceLaborTotal.labor.totalLabor = item.totalLabor;
      });
  }

  calculateTotalPriceLaborForSelectItem(event: PriceLaborQuantity) {
    this.priceAndLaborService
      .calculateTotalPriceLabor(event.price.price, event.labor.labor, event.quantity, event.priceLaborUnit)
      .subscribe((item) => {
        this.selectedCustomItem.priceTotal = item.totalPrice;
        this.selectedCustomItem.laborTotal = item.totalLabor;
        this.selectedCustomItem = { ...this.selectedCustomItem };
      });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.toggleManageWbsSlider(false);
  }
}
