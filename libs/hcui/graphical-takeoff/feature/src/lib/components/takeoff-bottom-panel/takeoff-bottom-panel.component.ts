import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { EstimateLineItem, WbsNode, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Observable } from 'rxjs';
import { GraphicalTakeoffCustomItemsOverviewComponent } from '../../containers/custom-items-overview/graphical-takeoff-custom-items-overview.component';

@Component({
  selector: 'mep-takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss'],
})
export class TakeoffBottomPanelComponent {
  @ViewChild(GraphicalTakeoffCustomItemsOverviewComponent)
  graphicalTakeoffCustomItemsOverview: GraphicalTakeoffCustomItemsOverviewComponent;

  alive: boolean = true;
  visible: boolean;

  constructor() {}

  @Input() activePanel = 'search';
  @Input() customItemsDataSource;
  @Input() deselectCustomItemRow;
  @Input() isPanelOpen = true;
  @Input() customItemQuantity = 0;
  @Input() forceQuantityReadonly;
  @Input() takeoffMode: TakeoffMode;

  @Input() selectedEstimateId$;
  @Input() accessToken$;
  @Input() customerWbsNodes$;
  @Input() isFeatureProWbsEnabled$: Observable<boolean>;
  @Input() isEstimateItemCreated$;
  @Input() isEstimateItemError$;
  @Input() isCustomItemSubmitted;
  @Input() isCustomItemSpinnerVisible;
  @Input() currencySymbol$;
  @Input() isSwissRegion$;
  @Input() isEUContent$;
  @Input() estimateIndustry$;
  @Input() shouldDeselectRow;

  @Output() public close = new EventEmitter<boolean>();
  @Output() customItemFormUpdated = new EventEmitter<EstimateLineItem>();
  @Output() customItemFormSubmitted = new EventEmitter<{ estimateItem: EstimateLineItem; node: WbsNode }>();
  @Output() customItemSelected = new EventEmitter<EstimateLineItem>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();
  @Output() customItemChanged = new EventEmitter<{ itemDescription: string; measureType: string }>();
  @Output() customItemQuantityCleared = new EventEmitter<any>();
  @Output() customItemFormCancelled = new EventEmitter();
  @Output() createCustomItem = new EventEmitter();

  //Align add takeoff item
  @Input() annotationGroupId: string;

  @Output() takeoffItemComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffItemOpenChange = new EventEmitter<boolean>();
  @Output() takeoffItemMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffItemQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffItemCommitted = new EventEmitter();
  @Output() takeoffItemCancelled = new EventEmitter();

  customItem: { itemDescription: string; measureType: string } = {
    itemDescription: null,
    measureType: null,
  };

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem) {
    this.removeRowFromAuditTrail.emit(estimateLineItem);
  }

  public handleCustomItemQuantityCleared() {
    this.customItemQuantityCleared.emit(this.customItem);
  }

  public handleCustomItemDescriptionChanged(value: string) {
    //put the description into the existing object and emit that object
    this.customItem.itemDescription = value;
    this.emitCustomItemChanged();
  }

  public handleCustomItemMeasureTypeChanged(value: any) {
    //put the measure type into the existing object and emit that object
    this.customItem.measureType = value;
    this.emitCustomItemChanged();
  }

  emitCustomItemChanged() {
    //Emit only when both description and measure type are present
    //if (this.customItem.itemDescription && this.customItem.measureType) {
    this.customItemChanged.emit(this.customItem);
    //}
  }

  //change 'any' to anonymous type. see whats emitted
  public handleCustomItemFormSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.customItemFormSubmitted.emit(eventObject);
  }

  public handleCustomItemFormUpdated(customItem: EstimateLineItem) {
    this.customItemFormUpdated.emit(customItem);
  }

  public handleCustomItemSelected(customItem: EstimateLineItem) {
    this.customItemSelected.emit(customItem);
  }

  handleCustomItemCancelled() {
    this.customItemFormCancelled.emit();
  }

  handleCreateCustomItem() {
    this.createCustomItem.emit();
  }

  //Align takeoff item
  onTakeoffItemComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffItemComponentReady.emit(e);
  }

  onTakeoffItemOpenChange(isOpen: boolean) {
    this.takeoffItemOpenChange.emit(isOpen);
  }

  onTakeoffItemMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffItemMeasureTypeChanged.emit(e);
  }

  onTakeoffItemQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffItemQuantityCleared.emit(e);
  }

  onTakeoffItemCommitted() {
    this.takeoffItemCommitted.emit();
  }

  onTakeoffItemCancelled() {
    this.takeoffItemCancelled.emit();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
