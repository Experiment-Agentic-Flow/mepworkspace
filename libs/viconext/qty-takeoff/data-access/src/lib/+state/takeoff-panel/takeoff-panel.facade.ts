import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffAction from '../takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';


/**
 * Ngrx facade for the TakeoffPanelComponent 
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class TakeoffPanelFacade {
  isTakeoffPanelBusy$: Observable<boolean>;
  isTakeoffPanelOpen$: Observable<boolean>;

  commitTakeoff$: Observable<void>;
  cancelTakeoff$: Observable<void>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.isTakeoffPanelBusy$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelBusy);
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpen);

    this.commitTakeoff$ = this.actions$.pipe(ofType(TakeoffAction.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(TakeoffAction.cancelTakeoff));
  }

  // takeoffPanelopened() {
  //   this.store.dispatch(TakeoffPanelAction.takeoffPanelOpened());
  // }

  takeoffPanelCommitted() {
    this.store.dispatch(TakeoffPanelAction.takeoffPanelCommitted());
  }

  takeoffPanelCancelled() {
    this.store.dispatch(TakeoffPanelAction.takeoffPanelCancelled());
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffPanelAction.takeoffPanelClosed());
  }

  takeoffPanelDestroyed() {
    this.store.dispatch(TakeoffPanelAction.takeoffPanelDestroyed());
  }
}
