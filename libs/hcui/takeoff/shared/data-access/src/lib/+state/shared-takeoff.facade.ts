import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ActiveTakeoff } from 'libs/hcui/takeoff/shared/model/src';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';
import * as TakeoffMeasureActions from './takeoff-measure/takeoff-measure.actions';

@Injectable({ providedIn: 'root' })
export class SharedTakeoffFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;
  takeoffStarted$: Observable<ActiveTakeoff>;
  isTakeoffLoaded$: Observable<boolean>;
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  takeoffQuantityCleared$: Observable<void>;
  takeoffCancelled$: Observable<void>;
  takeoffFinished$: Observable<void>;

  // Shared Events
  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(TakeoffActions.contentSelected({ catalog, itemId }));
  }

  constructor(private store: Store<any>, private actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff);

    this.takeoffStarted$ = this.actions$
      .pipe(ofType(TakeoffActions.takeoffDetailsLoaded))
      .pipe(switchMap(() => this.store.select(TakeoffQuery.getActiveTakeoff).pipe(take(1))));

    this.isTakeoffLoaded$ = this.store.select(TakeoffQuery.getIsTakeoffLoaded);

    this.measureTypeChanged$ = this.actions$.pipe(ofType(TakeoffMeasureActions.measureTypeSelected));

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(TakeoffMeasureActions.takeoffCountCleared, TakeoffMeasureActions.takeoffLengthCleared)
    );

    this.takeoffCancelled$ = this.actions$.pipe(ofType(TakeoffActions.takeoffPanelCancelled));

    this.takeoffFinished$ = this.actions$.pipe(
      ofType(TakeoffActions.takeoffPanelCancelled, TakeoffActions.takeoffPanelClosed, TakeoffActions.takeoffFinished)
    );
  }

  updateTakeoffCount(quantity: number) {
    this.store.dispatch(TakeoffActions.updateTakeoffCount({ quantity }));
  }

  updateTakeoffLength(quantity: number) {
    this.store.dispatch(TakeoffActions.updateTakeoffLength({ quantity }));
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffActions.commitTakeoff());
  }
}
