import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '@hcworkspace/hcui/estimate-takeoff/feature';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';

@Component({
  selector: 'mep-takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss'],
})
export class TakeoffBottomPanelComponent {
  constructor() {}

  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;

  @Output() close = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();

  //Align add takeoff item
  @Input() annotationGroupId: string;

  @Output() takeoffItemComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffItemOpenChange = new EventEmitter<boolean>();
  @Output() takeoffItemMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffItemQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffItemCommitted = new EventEmitter();
  @Output() takeoffItemCancelled = new EventEmitter();

  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  customItemGridStoreKey = 'graphical-custom-item-grid';

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem) {
    this.removeRowFromAuditTrail.emit(estimateLineItem);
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

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
