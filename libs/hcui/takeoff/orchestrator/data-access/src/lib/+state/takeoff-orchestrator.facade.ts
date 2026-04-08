import { Injectable, inject } from '@angular/core';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { linkLineItemAnnotationFailed, unlinkAnnotationFailed } from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  private store = inject(Store) as Store<TakeoffOrchestratorPartialState>;
  private actions$ = inject(Actions);

  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);
  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteTakeoffInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffInformation);
  unlinkErrorInformation$ = this.actions$.pipe(ofType(unlinkAnnotationFailed));
  linkErrorInformation$ = this.actions$.pipe(ofType(linkLineItemAnnotationFailed));
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  takeoffAnnotationGroups = this.store.selectSignal(takeoffOrchestratorQuery.getTakeoffAnnotationGroups);

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.store.dispatch(TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem }));
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    measurementId: string;
    count: number;
    length: number;
    estimateId: string;
    itemDescription: string;
    annotationSourceName: string;
    drawingId: string;
    annotationGroupsToSave?: AnnotationGroup[];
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

  setTakeoffAnnotationGroups(annotationGroups: TakeoffAnnotationGroup[]) {
    this.store.dispatch(TakeoffOrchestratorActions.setTakeoffAnnotationGroups({ annotationGroups }));
  }
}
