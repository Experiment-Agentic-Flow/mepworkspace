import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);
  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  linkErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getLinkErrorInformation);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteTakeoffInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffInformation);
  unlinkErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getUnlinkErrorInformation);
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  updateScaleInformation$ = this.store.select(takeoffOrchestratorQuery.getUpdateScaleInformation);

  constructor(private store: Store<TakeoffOrchestratorPartialState>) {}

  createLineItemsAnnotations(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    this.store.dispatch(
      TakeoffOrchestratorActions.createLineItemsAnnotations({ lineItems: lineItems, annotationGroup: annotationGroup })
    );
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.store.dispatch(TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem }));
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    count: number;
    length: number;
    estimateId: string;
    itemDescription: string;
    annotationSourceName: string;
  }) {
    this.store.dispatch(TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem }));
  }

  startDeleteTakeoff(deleteItems: {
    estimateLineItemIdList: string[];
    annotationGroupIdList: string[];
    estimateId: string;
  }) {
    this.store.dispatch(TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItems: deleteItems }));
  }


  updateScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(
      TakeoffOrchestratorActions.updateScale({ drawingId: drawingId, scaleMultiplierRatio: scaleMultiplierRatio })
    );
  }

  updateTakeoffByScaleChange(updateByScale: {
    estimateId: string;
    newScale: Scale;
    drawingId: string;
    scaleMultiplierRatio: number;
  }) {
    this.store.dispatch(TakeoffOrchestratorActions.updateTakeoffByScaleChange({ updateByScaleChange: updateByScale }));
  }

}
