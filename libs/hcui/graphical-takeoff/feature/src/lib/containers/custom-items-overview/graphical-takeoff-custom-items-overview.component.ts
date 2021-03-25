import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable} from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-graphical-takeoff-custom-items-overview',
  templateUrl: './graphical-takeoff-custom-items-overview.component.html',
  styleUrls: ['./graphical-takeoff-custom-items-overview.component.scss']
})
export class GraphicalTakeoffCustomItemsOverviewComponent implements OnInit {
  itemsDataSource: DataSource;
  isAlive = true;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedEstimateId: string;

  selectedCustomItem: EstimateLineItem;
  viewType$ = this.stateService.contentViewType$;
  isTakeoffItemSliderOpened = false;
  shouldDeselectRow = new BehaviorSubject(false);
  isCustomFormSubmitted = false;
  isCustomFormCleared = false;
  @Input() customItemQuantity;
  @Input() forceQuantityReadonly;

  @Input() selectedEstimateId$: Observable<string>;
  @Input() accessToken$: Observable<string>;
  @Input() customerWbsNodes$;
  @Input() featureWBS$;
  @Input() isEstimateItemCreated$;
  @Input() isEstimateItemError$;
  @Input() isCustomItemSubmitted$;
  @Input() isCustomItemSpinnerVisible$;
  @Input() currencySymbol$;
  @Input() isSwissRegion$;
  @Input() isEUContent$;
  @Input() estimateIndustry$;
  @Input() customItemFormCleared;

  @Output() customItemFormUpdated = new EventEmitter<EstimateLineItem>();
  @Output() customItemFormSubmitted = new EventEmitter<{ estimateItem: EstimateLineItem; node: WbsNode }>();
  @Output() customItemDescriptionChanged = new EventEmitter<string>();
  @Output() customItemQuantityCleared = new EventEmitter<any>();
  @Output() customItemMeasureTypeChanged = new EventEmitter<any>();

  constructor(private stateService: StateService) {}

  ngOnInit() {
    combineLatest([this.selectedEstimateId$, this.accessToken$])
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
        this.itemsDataSource = this.stateService.estimateItemServiceLoadItems(this.itemsDataSource, accessToken, requestOptions);
        this.selectedEstimateId = selectedEstimateId;
      });

    this.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.customerWbsNodes$;
      } else {
        this.wbsNodes$ = EMPTY;
      }
    });

    this.isEstimateItemCreated$.pipe(takeWhile(() => this.isAlive)).subscribe((isItemCreated) => {
      //only when a custom item is created reload the grid, clear the form and stop the spinner
      if (isItemCreated && this.isCustomFormSubmitted) {
        this.itemsDataSource.reload();
        this.stateService.updateCustomItemSubmittedSource(true);
        this.stateService.updateCustomItemSpinnerSource(false);
      }
    });

    this.isEstimateItemError$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isEstimateItemError) => {
        // only for a custom item, in case of error stop the spinner and do not clear the form
        if (isEstimateItemError && this.isCustomFormSubmitted) {
          this.stateService.updateCustomItemSubmittedSource(false);
          this.stateService.updateCustomItemSpinnerSource(false);
        }
      });
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isCustomFormSubmitted = true;
    this.customItemFormSubmitted.emit(eventObject);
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

    //Dispatch an event so the graphical takeoff component knows to start takeoff.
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

  // //happens when the custom item form is initialized. It returns the ItemId that will be associated when the custom item is saved.
  // //This will need to be associated with the annotations
  // onCustomItemFormInitialized(itemId: string){
  //   console.log('form Initialized - 2 ', itemId);
  //   this.customItemFormInitialized.emit(itemId);
  // }

  public onCustomItemFormUpdated(customItem: EstimateLineItem){
    this.customItemFormUpdated.emit(customItem);
  }
}
