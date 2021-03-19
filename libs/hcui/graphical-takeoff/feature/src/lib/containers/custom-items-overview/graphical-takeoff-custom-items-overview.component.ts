import {Component, OnInit, Output, EventEmitter, Input} from '@angular/core';
import { DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions, RequestOptions
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {StateService} from '@hcworkspace/hcui/estimate-takeoff/feature';
import DataSource from 'devextreme/data/data_source';
import {BehaviorSubject, combineLatest, EMPTY, Observable} from 'rxjs';
import {take, takeWhile} from 'rxjs/operators';

@Component({
  selector: 'mep-graphical-takeoff-custom-items-overview',
  templateUrl: './graphical-takeoff-custom-items-overview.component.html',
  styleUrls: ['./graphical-takeoff-custom-items-overview.component.scss']
})
export class GraphicalTakeoffCustomItemsOverviewComponent implements OnInit {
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

  @Input() customItemQuantity = 0;
  @Output() customItemFormInitialized = new EventEmitter<string>();
  @Output() customItemFormSubmitted = new EventEmitter<string>();
  @Output() customItemDescriptionChanged = new EventEmitter<string>();
  @Output() customItemQuantityCleared = new EventEmitter<any>();
  @Output() customItemMeasureTypeChanged = new EventEmitter<any>();

  constructor(
      private stateService: StateService, //Estimate Takeoff State Service
      private estimateItemService: EstimateLineItemService,
      private estimateTakeoffFacade: EstimateTakeoffFacade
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
      } else {
        this.wbsNodes$ = EMPTY;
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
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateItemService.updateCustomItemSpinnerSource(true);
    this.stateService.addEstimateItem(eventObject.estimateItem as EstimateLineItem, eventObject.node as WbsNode);
    this.isCustomFormSubmitted = true;
    this.customItemFormSubmitted.emit();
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
      isAssembly: false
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
    this.selectedCustomItem.wbsMetadata = null;
  }

  onCancelForm() {
    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  handleCustomItemDescriptionChange(value: string) {
    this.customItemDescriptionChanged.emit(value);
  }

  onCustomItemQuantityCleared(value: any) {
    this.customItemQuantityCleared.emit(value);
  }

  onCustomItemMeasureTypeChanged(value: any) {
    this.customItemMeasureTypeChanged.emit(value);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  //happens when the custom item form is initialized. It returns the ItemId that will be associated when the custom item is saved.
  //This will need to be associated with the annotations
  onCustomItemFormInitialized(itemId: string){
    console.log('form Initialized - 2 ', itemId);
    this.customItemFormInitialized.emit(itemId);
  }
}
