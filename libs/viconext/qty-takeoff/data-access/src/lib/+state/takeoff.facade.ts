import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as TakeoffAction from './takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { TakeoffState } from './takeoff.reducer';
import * as TakeoffQuery from './takeoff.selectors';
import { TakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class TakeoffFacade {
  takeoffStarted$: Observable<void>;
  takeoffFinished$: Observable<void>;
  takeoffItem$: Observable<TakeoffItem>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.takeoffItem$ = this.store.select(TakeoffQuery.getTakeoff);

    this.takeoffFinished$ = this.actions$.pipe(
      ofType(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, TakeoffAction.takeoffCommitSuccess)
    );
  }

  updateTakeoffCount(value: string) {
    this.store.dispatch(TakeoffAction.updateTakeoffItemDescription({ value }));
  }

  updateTakeoffLength(value: string) {
    this.store.dispatch(TakeoffAction.updateTakeoffItemType({ value }));
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffAction.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffAction.commitTakeoff());
  }

  onAddTakeoffButtonClick(){
    this.store.dispatch(TakeoffAction.addTakeoffButtonClick());
  }
}
