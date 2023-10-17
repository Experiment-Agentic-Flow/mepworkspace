import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  TakeoffAuditTrailComponent,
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

  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  customItemGridStoreKey = 'graphical-custom-item-grid';

  isAutoFittingsEnabled$: Observable<boolean>;

  constructor(stateService: StateService, coreTakeoffFacade: CoreTakeoffFacade) {
    const isDrawingSelected$ = stateService.selectedDrawing$.pipe(
      withLatestFrom(stateService.selectedEstimateId$),
      map(([drawingId, estimateId]) => {
        return drawingId !== estimateId;
      })
    );

    this.isAutoFittingsEnabled$ = combineLatest<[boolean, boolean, boolean]>([
      stateService.featureAutomaticFittings$,
      isDrawingSelected$,
      coreTakeoffFacade.activeTakeoff$.pipe(map((takeoff) => takeoff?.measureType === ItemMeasureType.Length)),
    ]).pipe(
      map(([isAutoFittingsFeatureEnabled, isDrawingSelected, isLengthMeasure]) => {
        return isAutoFittingsFeatureEnabled && isDrawingSelected && isLengthMeasure;
      })
    );
  }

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
