import { BehaviorSubject } from 'rxjs';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import {
  RequestOptions,
  EstimateLineItemService,
  FilterOptions,
  EstimateTakeoffFacade,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { Guid } from 'guid-typescript';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '../../components/takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() gridStoreKey = 'custom-item-grid';
  @Input() panelHeight = 'calc(100vh - 98px)';
  @Output() takeoffItemComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffItemOpenChange = new EventEmitter<boolean>();
  @Output() takeoffItemMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffItemQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffItemCommitted = new EventEmitter();
  @Output() takeoffItemCancelled = new EventEmitter();

  activeDrawing = null;
  itemsDataSource: DataSource;
  isAlive = true;
  isTakeoffCreateCustomItemSliderOpened = false;
  isTakeoffItemSliderOpened = false;
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: Catalog.Custom,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: filter,
        };
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(
          this.itemsDataSource,
          requestOptions
        );
        this.selectedEstimateId = selectedEstimateId;
      });

    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));
  }

  onCreateCustomItemClicked() {
    this.isTakeoffCreateCustomItemSliderOpened = true;
    this.takeoffItemOpenChange.emit(true);
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
  }

  onCreateTakeoffItemComponentReady(eventArgs: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffItemComponentReady.emit(eventArgs);
  }

  onCreateTakeoffItemQuantityCleared(eventArgs: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffItemQuantityCleared.emit(eventArgs);
  }

  onCreateTakeoffItemMeasureTypeChanged(eventArgs: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffItemMeasureTypeChanged.emit(eventArgs);
  }

  onCreateTakeoffItemCommitted() {
    this.itemsDataSource.reload();
    this.takeoffItemCommitted.emit();
  }

  onCreateTakeoffItemCancelled() {
    this.takeoffItemCancelled.emit();
  }

  onCreateTakeoffItemOpenChange(isOpen) {
    if (!isOpen) {
      this.shouldDeselectRow.next(true);
    }

    this.takeoffItemOpenChange.emit(isOpen);
  }

  onCustomItemSelected(rowEventObject: EstimateLineItem) {
    this.isTakeoffItemSliderOpened = true;
    this.takeoffItemOpenChange.emit(true);
    this.estimateTakeoffFacade.setSelectedLineItem({
      ...rowEventObject,
      drawingId: this.activeDrawing?.id ?? this.selectedEstimateId,
      drawingName: this.activeDrawing?.name,
      id: Guid.create().toString(),
      quantity: null,
      priceTotal: 0,
      laborTotal: 0,
      wbsMetadata: null,
    });
  }

  onTakeoffItemComponentReady(eventArgs: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffItemComponentReady.emit(eventArgs);
  }

  onTakeoffItemQuantityCleared(eventArgs: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffItemQuantityCleared.emit(eventArgs);
  }

  onTakeoffItemMeasureTypeChanged(eventArgs: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffItemMeasureTypeChanged.emit(eventArgs);
  }

  onTakeoffItemCommitted() {
    this.takeoffItemCommitted.emit();
  }

  onTakeoffItemCancelled() {
    this.takeoffItemCancelled.emit();
  }

  onTakeoffItemOpenChange(isOpen) {
    if (!isOpen) {
      this.shouldDeselectRow.next(true);
    }

    this.takeoffItemOpenChange.emit(isOpen);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
