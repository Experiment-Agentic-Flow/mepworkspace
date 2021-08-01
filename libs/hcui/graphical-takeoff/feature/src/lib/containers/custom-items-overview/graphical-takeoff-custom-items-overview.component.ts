import { Component, OnInit, Output, EventEmitter, Input, ViewChild, OnDestroy } from '@angular/core';
import { EstimateLineItem, WbsNode, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import * as _ from 'lodash';
import { TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/takeoff/ui';

@Component({
  selector: 'mep-graphical-takeoff-custom-items-overview',
  templateUrl: './graphical-takeoff-custom-items-overview.component.html',
  styleUrls: ['./graphical-takeoff-custom-items-overview.component.scss'],
})
export class GraphicalTakeoffCustomItemsOverviewComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffAddCustomItemComponent) takeoffAddCustomItem: TakeoffAddCustomItemComponent;

  itemsDataSource: DataSource;
  isAlive = true;
  wbsNodes$: Observable<WbsNode[]>;
  selectedWbsNode$: Observable<WbsNode>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  selectedEstimateId: string;
  viewType$ = this.stateService.contentViewType$;
  isCustomItemSliderOpened = false;
  isCustomFormSubmitted = false;
  isCustomFormCleared = false;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isLineItemDescriptionUniqueError$: Observable<boolean>;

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
  @Output() customItemFormCancelled = new EventEmitter();
  @Output() createCustomItem = new EventEmitter();

  constructor(private stateService: StateService) {}

  ngOnInit() {
    combineLatest([this.selectedEstimateId$, this.accessToken$])
      .pipe(
        takeWhile(() => this.isAlive),
        filter(([selectedEstimateId, accessToken]) => (selectedEstimateId != null) && (accessToken != null))
      )
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: 'Custom',
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: filter,
        };
        this.itemsDataSource = this.stateService.estimateItemServiceGetConfiguration(
          this.itemsDataSource,
          requestOptions
        );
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
        this.isCustomItemSliderOpened = false;
      }
    });

    this.isEstimateItemError$.pipe(takeWhile(() => this.isAlive)).subscribe((isEstimateItemError) => {
      // only for a custom item, in case of error stop the spinner and do not clear the form
      if (isEstimateItemError && this.isCustomFormSubmitted) {
        this.stateService.updateCustomItemSubmittedSource(false);
        this.stateService.updateCustomItemSpinnerSource(false);
      }
    });

    this.isLineItemDescriptionUniqueError$ = this.stateService.isLineItemDescriptionUniqueError$;
    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.isCustomFormSubmitted = true;
    this.stateService.updateCustomItemSpinnerSource(true);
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

  onCustomItemFormUpdated(customItem: EstimateLineItem) {
    this.customItemFormUpdated.emit(customItem);
  }

  onCustomItemQuantityCleared(value: any) {
    this.customItemQuantityCleared.emit(value);
  }

  onCustomItemMeasureTypeChanged(value: any) {
    this.customItemMeasureTypeChanged.emit(value);
  }

  onCreateCustomItem() {
    this.isCustomItemSliderOpened = true;
    this.stateService.setIsLineItemDescriptionUniqueError(false);
    this.stateService.setIsAssemblyDescriptionUniqueError(false);
    this.createCustomItem.emit();
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  onCancelForm() {
    this.isCustomItemSliderOpened = false;
    this.customItemFormCancelled.emit();
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
