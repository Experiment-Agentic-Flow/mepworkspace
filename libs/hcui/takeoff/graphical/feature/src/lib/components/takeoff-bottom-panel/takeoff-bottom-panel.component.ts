import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffAuditTrailComponent,
  TakeoffCommittedEventArgs,
} from '@hcworkspace/takeoff/estimate/feature';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';

@Component({
  selector: 'mep-takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss'],
})
export class TakeoffBottomPanelComponent {
  constructor(stateService: StateService) {
    stateService.featureDevRefactorTakeoff$
      .pipe(take(1))
      .subscribe((featureDevRefactorTakeoff) => (this.featureDevRefactorTakeoff = featureDevRefactorTakeoff));

    stateService.featureDevRefactorAssemblyTakeoff$
      .pipe(take(1))
      .subscribe((featureDevRefactorAssemblyTakeoff) => (this.featureDevRefactorAssemblyTakeoff = featureDevRefactorAssemblyTakeoff));

    stateService.selectedDrawing$.pipe(take(1)).subscribe((selectedDrawing) => {
      this.sliderPanelTopPosition = selectedDrawing ? '102px' : '39px';
    });
  }

  @ViewChild(TakeoffAuditTrailComponent) auditTrail: TakeoffAuditTrailComponent;

  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;

  @Output() close = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();
  @Output() duplicateItemPanelOpenChangeFromAuditTrail = new EventEmitter<boolean>();

  //Align add takeoff item
  @Input() annotationGroupId: string;

  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  customItemGridStoreKey = 'graphical-custom-item-grid';

  sliderPanelTopPosition = '39px';
  featureDevRefactorTakeoff = false;
  featureDevRefactorAssemblyTakeoff = false;

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem) {
    this.removeRowFromAuditTrail.emit(estimateLineItem);
  }

  onSelectItemId(id: string) {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onDuplicateItemPanelOpenChangeFromAuditTrail(isOpen: boolean) {
    this.duplicateItemPanelOpenChangeFromAuditTrail.emit(isOpen);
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

  onTakeoffCommitted(eventArgs: TakeoffCommittedEventArgs) {
    this.takeoffCommitted.emit(eventArgs);
  }

  onTakeoffCancelled() {
    this.takeoffCancelled.emit();
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
