import { Injectable } from '@angular/core';
import { Action, Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';
import * as TakeoffQuery from './shared-takeoff.selectors';
import * as TakeoffActions from './shared-takeoff.actions';

@Injectable({ providedIn: 'any' })
export class TakeoffPanelFacade {
  readonly isTakeoffPanelOpen$: Observable<boolean>;
  readonly commitTakeoff$: Observable<Action>;
  readonly cancelTakeoff$: Observable<Action>;

  constructor(private actions$: Actions, private store: Store<any>) {
    this.isTakeoffPanelOpen$ = this.store.select(TakeoffQuery.getIsTakeoffPanelOpen);
    this.commitTakeoff$ = this.actions$.pipe(ofType(TakeoffActions.commitTakeoff));
    this.cancelTakeoff$ = this.actions$.pipe(ofType(TakeoffActions.cancelTakeoff));
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffActions.takeoffPanelClosed());
  }
}
