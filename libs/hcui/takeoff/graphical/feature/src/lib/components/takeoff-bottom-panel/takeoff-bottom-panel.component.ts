import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffAuditTrailComponent,
  TakeoffCommittedEventArgs,
} from '@hcworkspace/takeoff/estimate/feature';
import { combineLatest, Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss'],
})
export class TakeoffBottomPanelComponent {
  featureRefactorFavoriteTakeoff$: Observable<boolean>

  constructor(stateService: StateService, sharedTakeoffFacade: SharedTakeoffFacade) {
    this.featureRefactorFavoriteTakeoff$ = stateService.featureRefactorFavoriteTakeoff$;
    stateService.featureDevRefactorTakeoff$
      .pipe(take(1))
      .subscribe((featureDevRefactorTakeoff) => (this.featureDevRefactorTakeoff = featureDevRefactorTakeoff));

    stateService.featureDevRefactorAssemblyTakeoff$
      .pipe(take(1))
      .subscribe(
        (featureDevRefactorAssemblyTakeoff) =>
          (this.featureDevRefactorAssemblyTakeoff = featureDevRefactorAssemblyTakeoff)
      );

    const isDrawingSelected$ = stateService.selectedDrawing$.pipe(
      withLatestFrom(stateService.selectedEstimateId$),
      map(([drawingId, estimateId]) => {
        return drawingId !== estimateId;
      })
    );

    this.isAutoFittingsEnabled$ = combineLatest([
      stateService.featureAutomaticFittings$,
      isDrawingSelected$,
      sharedTakeoffFacade.activeTakeoff$.pipe(map((takeoff) => takeoff?.measureType === ItemMeasureType.Length)),
    ]).pipe(
      map(([isAutoFittingsFeatureEnabled, isDrawingSelected, isLengthMeasure]) => {
        return isAutoFittingsFeatureEnabled && isDrawingSelected && isLengthMeasure;
      })
    );

    stateService.featureDevRefactorCustomTakeoff$
      .pipe(take(1))
      .subscribe(
        (featureDevRefactorCustomTakeoff) => (this.featureDevRefactorCustomTakeoff = featureDevRefactorCustomTakeoff)
      );
  }

  @ViewChild(TakeoffAuditTrailComponent) auditTrail: TakeoffAuditTrailComponent;

  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;

  //Align add takeoff item
  @Input() annotationGroupId: string;

  @Output() close = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();
  @Output() duplicateItemPanelOpenChangeFromAuditTrail = new EventEmitter<boolean>();

  @Output() linkAnnotationChanged = new EventEmitter<{
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
  }>();

  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  customItemGridStoreKey = 'graphical-custom-item-grid';

  featureDevRefactorTakeoff = false;
  featureDevRefactorAssemblyTakeoff = false;
  featureDevRefactorCustomTakeoff = false;
  isAutoFittingsEnabled$: Observable<boolean>;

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

  onLinkChange(linkSnackBarDetails: {
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
  }) {
    this.linkAnnotationChanged.emit(linkSnackBarDetails);
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
