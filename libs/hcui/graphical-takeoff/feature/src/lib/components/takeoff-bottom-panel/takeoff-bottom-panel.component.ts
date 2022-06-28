import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffAuditTrailComponent,
} from '@hcworkspace/hcui/estimate-takeoff/feature';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';

@Component({
  selector: 'mep-takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss'],
})
export class TakeoffBottomPanelComponent {
  constructor() {}

  @ViewChild(TakeoffAuditTrailComponent) auditTrail: TakeoffAuditTrailComponent;

  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;

  @Output() close = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();
  @Output() selectRowFromAuditTrail = new EventEmitter<EstimateLineItem>();

  //Align add takeoff item
  @Input() annotationGroupId: string;

  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();

  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  customItemGridStoreKey = 'graphical-custom-item-grid';

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem) {
    this.removeRowFromAuditTrail.emit(estimateLineItem);
  }

  onSelectRow(estimateLineItem: EstimateLineItem) {
    this.selectRowFromAuditTrail.emit(estimateLineItem);
  }

  //Align takeoff item
  onTakeoffPanelComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffPanelComponentReady.emit(e);
  }

  onTakeoffPanelOpenChange(isOpen: boolean) {
    this.takeoffPanelOpenChange.emit(isOpen);
  }

  onTakeoffMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffMeasureTypeChanged.emit(e);
  }

  onTakeoffQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffQuantityCleared.emit(e);
  }

  onTakeoffCommitted() {
    this.takeoffCommitted.emit();
  }

  onTakeoffCancelled() {
    this.takeoffCancelled.emit();
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
