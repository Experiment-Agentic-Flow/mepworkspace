import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import * as TakeoffQuery from './shared-takeoff.selectors';
import * as TakeoffActions from './shared-takeoff.actions';

// ! This "TakeoffPanelFacade"  is intended to be used by the shared takeoff panel feature component. It is not intended to be consumed by
// other takeoff feature libraries. For common shared concerns we have the "SharedTakeoffFacade" which acts as an interface to the shared feature state.
@Injectable({ providedIn: 'any' })
export class SharedTakeoffPanelFacade {
  
  readonly isTakeoffPanelOpen$: Observable<boolean>;
 

  constructor(private actions$: Actions, private store: Store<any>) {
    this.isTakeoffPanelOpen$ = this.actions$.pipe(switchMap(() => this.store.select(TakeoffQuery.getIsTakeoffPanelOpen)));
  }

  takeoffPanelClosed() {
    this.store.dispatch(TakeoffActions.takeoffPanelClosed());
  }
}
 