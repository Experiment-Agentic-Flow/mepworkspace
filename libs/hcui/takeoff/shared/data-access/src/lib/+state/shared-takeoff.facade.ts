import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ActiveTakeoff } from 'libs/hcui/takeoff/shared/model/src';
import { Observable } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class SharedTakeoffFacade {
  readonly activeTakeoff$: Observable<ActiveTakeoff>;
  readonly takeoffStarted$: Observable<ActiveTakeoff>;
  readonly isTakeoffLoaded$: Observable<boolean>;

  // Shared Events
  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(TakeoffActions.contentSelected({ catalog, itemId }));
  }

  constructor(private store: Store<any>, private actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff).pipe(filter((takeoff) => !!takeoff));

    this.takeoffStarted$ = this.actions$
      .pipe(ofType(TakeoffActions.contentSelected))
      .pipe(switchMap(() => this.store.select(TakeoffQuery.getActiveTakeoff).pipe(take(1))));

    this.isTakeoffLoaded$ = this.store.select(TakeoffQuery.getIsTakeoffLoaded);
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffActions.commitTakeoff());
  }
}
