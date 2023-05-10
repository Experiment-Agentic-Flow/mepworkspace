import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as TakeoffAction from './takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class TakeoffFacade {
  takeoffStarted$: Observable<void>;
  takeoffFinished$: Observable<void>;

  constructor(private store: Store<any>, private actions$: Actions) {

    this.takeoffFinished$ = this.actions$.pipe(
      ofType(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, SharedTakeoffAction.takeoffCommitSuccess)
    );
  }

  updateTakeoffCount(quantity: number) {
    this.store.dispatch(TakeoffAction.updateTakeoffCount({ quantity }));
  }

  updateTakeoffLength(quantity: number) {
    this.store.dispatch(TakeoffAction.updateTakeoffLength({ quantity }));
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffAction.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffAction.commitTakeoff());
  }
}
