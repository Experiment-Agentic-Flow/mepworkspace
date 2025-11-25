import { Injectable, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { delay } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';
import { unlinkAnnotationFailed } from './takeoff-orchestrator.actions';
import { linkLineItemAnnotationFailed } from './takeoff-orchestrator.actions';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);
  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteTakeoffInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffInformation);
  unlinkErrorInformation$ = this.actions$.pipe(ofType(unlinkAnnotationFailed));
  linkErrorInformation$ = this.actions$.pipe(ofType(linkLineItemAnnotationFailed));
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  takeoffAnnotationGroups = this.store.selectSignal(takeoffOrchestratorQuery.getTakeoffAnnotationGroups);
  //use this observable to determine if the scale change is in progress in split window takeoff because drawing api is available only in split window drawing
  private _isScaleChangeInProgress = signal(false);
  readonly isChangeScaleInProgress: Signal<boolean> = this._isScaleChangeInProgress.asReadonly();

  constructor(
    private store: Store<TakeoffOrchestratorPartialState>,
    private actions$: Actions
  ) {
    this.actions$
      .pipe(ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChange), delay(200), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(true));

    this.actions$
      .pipe(ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(false));

    this.actions$
      .pipe(ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed), takeUntilDestroyed())
      .subscribe(() => this._isScaleChangeInProgress.set(false));
  }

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

  setTakeoffAnnotationGroups(annotationGroups: AnnotationGroup[]) {
    this.store.dispatch(TakeoffOrchestratorActions.setTakeoffAnnotationGroups({ annotationGroups }));
  }
}
