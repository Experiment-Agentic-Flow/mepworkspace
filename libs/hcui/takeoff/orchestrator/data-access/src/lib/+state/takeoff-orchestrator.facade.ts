import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { delay, map, merge } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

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
  //use this observable to determine if the scale change is in progress in split window takeoff because drawing api is available only in split window drawing
  isChangeScaleInProgress$ = merge(
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChange),
      map(() => true),
      delay(200)
    ),
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess),
      map(() => false)
    ),
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed),
      map(() => false)
    )
  );

  constructor(
    private store: Store<TakeoffOrchestratorPartialState>,
    private actions$: Actions
  ) {}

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
    annotationGroupToSave?: AnnotationGroup;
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
}
