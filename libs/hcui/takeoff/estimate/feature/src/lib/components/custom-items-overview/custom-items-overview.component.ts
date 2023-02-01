import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../../components/takeoff-add-item/takeoff-add-item-event-args.model';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() gridStoreKey = 'custom-item-grid';
  @Input() panelHeight;
  @Input() panelTopPosition = '39px';
  @Input() showAutomaticFittings = false;
  @Input() isQuantityReadOnly: boolean;
  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  @ViewChild(CustomItemGridComponent) customItemGrid: CustomItemGridComponent;

  activeDrawing = null;
  itemsDataSource: DataSource;
  isAlive = true;
  isTakeoffCreateCustomItemSliderOpened = false;
  isTakeoffItemSliderOpened = false;
  selectedEstimateId: string;
  shouldDeselectRow = new BehaviorSubject(false);
  itemToReplace: EstimateLineItem;
  isReplaceTakeoffPanelOpen = false;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  ngOnInit() {
    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.isAlive)).subscribe((selectedEstimateId) => {
      const filter: FilterOptions = {
        estimateId: selectedEstimateId,
        catalog: Catalog.Custom,
      };
      const requestOptions: RequestOptions = {
        filterOptions: filter,
      };
      this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(this.itemsDataSource, requestOptions);
      this.selectedEstimateId = selectedEstimateId;
    });

    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));
    this.stateService.featureDevBreadcrumbs$
      .pipe(
        take(1),
        filter((featureDevBreadcrumbs) => featureDevBreadcrumbs)
      )
      .subscribe(() => {
        if (!this.panelHeight) {
          this.panelHeight = 'calc(100vh - 119px)';
        }
      });
  }

  onCreateCustomItemClicked() {
    this.isTakeoffCreateCustomItemSliderOpened = true;
    this.takeoffPanelOpenChange.emit(true);
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
  }

  onCreateTakeoffPanelComponentReady(eventArgs: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffPanelComponentReady.emit(eventArgs);
  }

  onCreateTakeoffQuantityCleared(eventArgs: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffQuantityCleared.emit(eventArgs);
  }

  onCreateTakeoffMeasureTypeChanged(eventArgs: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffMeasureTypeChanged.emit(eventArgs);
  }

  onCreateTakeoffCommitted(eventArgs: TakeoffCommittedEventArgs) {
    this.itemsDataSource.reload();
    this.takeoffCommitted.emit(eventArgs);
  }

  onCreateTakeoffCancelled() {
    this.takeoffCancelled.emit();
  }

  onCreateTakeoffPanelOpenChange(isOpen) {
    if (!isOpen) {
      this.shouldDeselectRow.next(true);
    }

    this.takeoffPanelOpenChange.emit(isOpen);
  }

  onCustomItemSelected(rowEventObject: EstimateLineItem) {
    this.isTakeoffItemSliderOpened = true;
    this.takeoffPanelOpenChange.emit(true);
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

  onReplaceCustomItemPanelOpenChange(isOpen) {
    if (!isOpen) {
      this.itemToReplace = undefined;
    }
  }

  onTakeoffPanelComponentReady(eventArgs: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffPanelComponentReady.emit(eventArgs);
  }

  onTakeoffQuantityCleared(eventArgs: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffQuantityCleared.emit(eventArgs);
  }

  onTakeoffMeasureTypeChanged(eventArgs: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffMeasureTypeChanged.emit(eventArgs);
  }

  onTakeoffCommitted(eventArgs: TakeoffCommittedEventArgs) {
    this.takeoffCommitted.emit(eventArgs);
  }

  onTakeoffCancelled() {
    this.takeoffCancelled.emit();
  }

  onTakeoffPanelOpenChange(isOpen) {
    if (!isOpen) {
      this.shouldDeselectRow.next(true);
    }

    this.takeoffPanelOpenChange.emit(isOpen);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  onCustomItemGridReplaceRowClicked(item: EstimateLineItem) {
    this.itemToReplace = cloneDeep(item);
    //reset with the first, the itemId is used on server in case of custom items all items are replaced
    if (this.itemToReplace?.id?.length > 0) {
      this.itemToReplace.id = item.id[0];
    }
    this.isReplaceTakeoffPanelOpen = true;
  }

  onReplacementSuccess() {
    this.customItemGrid.clearRowSelection();
    this.customItemGrid.refreshGrid();
  }
}
