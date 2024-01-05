import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
      map(([drawing, estimateId]) => {
        return drawing.id !== estimateId;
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

    //refresh audit trail when scale is updated or annotation group is updated and audit trail is active. 
    //It used here because this component is used in both graphical and split-takeoff while takeoff-audit-trail is used also in full takeoff.
    combineLatest([stateService.updateScaleInformation$, stateService.isAnnotationGroupUpdated$])
    .pipe(
      filter(
        ([updateScaleInformation, isAnnotationGroupUpdated]) =>
          (updateScaleInformation || isAnnotationGroupUpdated) &&
          this.activePanel === TakeoffBottomPanelType.AuditTrail
      ),
      takeUntilDestroyed()
    )
    .subscribe(() => {
      this.auditTrail.refreshAuditTrail();
    });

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
