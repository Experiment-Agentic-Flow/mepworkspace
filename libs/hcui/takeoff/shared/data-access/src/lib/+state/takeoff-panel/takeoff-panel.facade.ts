import { Injectable } from '@angular/core';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffQuery from '.././shared-takeoff.selectors';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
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

  activeTakeoff$: Observable<ActiveTakeoff>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.isTakeoffPanelBusy$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelBusy);
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffPanelQuery.getIsTakeoffPanelOpen);
    this.commitTakeoff$ = this.actions$.pipe(ofType(SharedTakeoffAction.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(SharedTakeoffAction.cancelTakeoff));
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getTakeoff);
  }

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
