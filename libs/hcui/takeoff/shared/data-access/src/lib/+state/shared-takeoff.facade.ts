import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ActiveTakeoff } from 'libs/hcui/takeoff/shared/model/src';
import { Observable } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class SharedTakeoffFacade {
  // Published Data Streams
  readonly activeTakeoff$: Observable<ActiveTakeoff>;
  readonly takeoffStarted$: Observable<ActiveTakeoff>;

  // Shared Events
  takeoffContentSelected(catalog: Catalog, description: string, itemId: string) {
    this.store.dispatch(TakeoffActions.contentSelected({ catalog, description, itemId }));
  }

  constructor(private store: Store<any>, private actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff).pipe(filter((takeoff) => !!takeoff));

    this.takeoffStarted$ = this.actions$
      .pipe(ofType(TakeoffActions.contentSelected))
      .pipe(switchMap(() => this.store.select(TakeoffQuery.getActiveTakeoff).pipe(take(1))));
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffActions.commitTakeoff());
  }
}
