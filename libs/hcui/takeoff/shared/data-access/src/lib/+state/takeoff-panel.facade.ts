import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class TakeoffPanelFacade {
  readonly isTakeoffPanelOpen$: Observable<boolean>;
  readonly commitTakeoff$: Observable<Action>;
  readonly cancelTakeoff$: Observable<Action>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffQuery.getIsTakeoffPanelOpen);
    this.commitTakeoff$ = this.actions$.pipe(ofType(TakeoffActions.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(TakeoffActions.cancelTakeoff));
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffActions.takeoffPanelClosed());
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }
}
