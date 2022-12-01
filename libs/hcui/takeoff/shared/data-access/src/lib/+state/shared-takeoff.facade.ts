import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as TakeoffActions from './shared-takeoff.actions';

// ! Public interface to the shared takeoff feature (to be consumed by components / services only)
// ! Exposes streams of data / events to consumers that are of interest
// ! Exposes commands to consumers that will act against the shared state
@Injectable({
  providedIn: 'root',
})
export class SharedTakeoffFacade {
  
  constructor(private actions$: Actions, private store: Store<any>) { }

  startTakeoff() {
    this.store.dispatch(TakeoffActions.startTakeoff());
  }

 
}
