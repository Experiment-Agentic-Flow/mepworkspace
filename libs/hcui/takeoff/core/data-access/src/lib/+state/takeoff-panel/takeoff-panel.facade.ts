import { Injectable } from '@angular/core';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import * as TakeoffQuery from '../core-takeoff.selectors';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';
import * as TakeoffContextQuery from '../takeoff-context/takeoff-context.selectors';
import * as TakeoffMeasureQuery from '../takeoff-measure/takeoff-measure.selectors';

@Injectable({ providedIn: 'root' })
export class TakeoffPanelFacade {
  isTakeoffPanelBusy$: Observable<boolean>;
  isTakeoffPanelOpen$: Observable<boolean>;

  externalCommitConfirmed$: Observable<void>;
  cancelTakeoff$: Observable<void>;
  activeTakeoff$: Observable<ActiveTakeoff>;
  takeoffError$: Observable<void>;
  takeoffFinished$: Observable<void>;

  isLinkedMeasureCommitted = this.store.selectSignal(TakeoffContextQuery.getIsLinkedMeasureCommitted);
  isTwoStageCommit = this.store.selectSignal(TakeoffContextQuery.getIsTwoStageCommit);
  isMeasureLinked = this.store.selectSignal(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);

  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {
    this.isTakeoffPanelBusy$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelBusy);
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpen);
    this.externalCommitConfirmed$ = this.actions$.pipe(ofType(CoreTakeoffAction.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(CoreTakeoffAction.cancelTakeoff));
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getTakeoff);
    this.takeoffError$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));
    this.takeoffFinished$ = this.actions$.pipe(
      ofType(
        TakeoffPanelAction.panelCancelled,
        TakeoffPanelAction.panelClosed,
        CoreTakeoffAction.takeoffCommitSuccess,
        CoreTakeoffAction.takeoffEditSuccess
      )
    );
  }

  requestMeasureCommit() {
    this.store.dispatch(TakeoffPanelAction.requestLinkedMeasureCommit());
  }

  takeoffPanelCommit() {
    this.store.dispatch(TakeoffPanelAction.takeoffPanelCommitted());
  }

  takeoffPanelCancelled() {
    this.store.dispatch(TakeoffPanelAction.panelCancelled());
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffPanelAction.panelClosed());
  }

  takeoffPanelDestroyed() {
    this.store.dispatch(TakeoffPanelAction.panelDestroyed());
  }
}
