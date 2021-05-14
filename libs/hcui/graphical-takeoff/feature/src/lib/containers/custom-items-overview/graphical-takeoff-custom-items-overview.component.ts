import { Component, OnInit, Output, EventEmitter, Input, ViewChild } from '@angular/core';
import { EstimateLineItem, WbsNode, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { FilterOptions, PriceAndLaborService, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable} from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import * as _ from 'lodash';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-graphical-takeoff-custom-items-overview',
  templateUrl: './graphical-takeoff-custom-items-overview.component.html',
  styleUrls: ['./graphical-takeoff-custom-items-overview.component.scss']
})
export class GraphicalTakeoffCustomItemsOverviewComponent implements OnInit {
  @ViewChild(TakeoffAddCustomItemComponent) takeoffAddCustomItem: TakeoffAddCustomItemComponent;

  itemsDataSource: DataSource;
  isAlive = true;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  selectedEstimateId: string;
  viewType$ = this.stateService.contentViewType$;
  isTakeoffItemSliderOpened = false;
  isCustomFormSubmitted = false;
  isCustomFormCleared = false;
  priceLaborTotal: PriceLaborQuantity;
  isServerSideCalculationsFeatureFlagOn: boolean;

  @Input() takeoffMode: TakeoffMode;
  @Input() shouldDeselectRow: BehaviorSubject<boolean>;
  @Input() customItemQuantity;
  @Input() forceQuantityReadonly;
  @Input() selectedEstimateId$: Observable<string>;
  @Input() accessToken$: Observable<string>;
  @Input() featureWBS$;
  @Input() isEstimateItemCreated$;
  @Input() isEstimateItemError$;
  @Input() isCustomItemSubmitted$;
  @Input() isCustomItemSpinnerVisible$;
  @Input() currencySymbol$;
  @Input() isSwissRegion$;
  @Input() isEUContent$;
  @Input() estimateIndustry$;

  @Output() customItemFormUpdated = new EventEmitter<EstimateLineItem>();
  @Output() customItemFormSubmitted = new EventEmitter<{ estimateItem: EstimateLineItem; node: WbsNode }>();
  @Output() customItemDescriptionChanged = new EventEmitter<string>();
  @Output() customItemQuantityCleared = new EventEmitter<any>();
  @Output() customItemMeasureTypeChanged = new EventEmitter<any>();
  @Output() customItemSelected = new EventEmitter<EstimateLineItem>();

  constructor(private stateService: StateService, private priceAndLaborService: PriceAndLaborService, private licenseFacade: LicenseFacade) {}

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
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
        this.selectedWbsNode$ = this.stateService.lastUsedNode$;
      } else {
        this.wbsNodes$ = EMPTY;
        this.selectedWbsNode$ = EMPTY;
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

    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.licenseFacade.featureServerSideCalculations$.pipe(takeWhile(() => this.isAlive)).subscribe(featureFlag => this.isServerSideCalculationsFeatureFlagOn = featureFlag);
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isCustomFormSubmitted = true;
    this.customItemFormSubmitted.emit(eventObject);
  }

  onCustomItemSelected(rowEventObject) {
    // cloneDeep to create a new copy of the selected custom object for takeoff slider
    const selectedCustomItem = _.cloneDeep(rowEventObject);
    selectedCustomItem.id = Guid.create().toString();
    selectedCustomItem.quantity = null;
    selectedCustomItem.wbsMetadata = null;

    //Dispatch an event so the graphical takeoff component knows to start takeoff.
    this.customItemSelected.emit(selectedCustomItem);
  }

  handleCustomItemDescriptionChange(value: string) {
    this.customItemDescriptionChanged.emit(value);
  }

  onCustomItemFormUpdated(customItem: EstimateLineItem){
    this.customItemFormUpdated.emit(customItem);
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
}
