import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { distinctUntilChanged, filter, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from 'libs/hcui/takeoff/shared/model/src';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class SharedTakeoffFacade {
  // Published Data Streams
  readonly activeTakeoff$: Observable<ActiveTakeoff>;
  readonly takeoffCount$: Observable<number>;
  readonly takeoffLength$: Observable<number>;

  // Published Event Streams
  readonly measureTypeChanged$: Observable<{ measureType: ItemMeasureType } & Action>;
  readonly takeoffFinished$: Observable<Action>;
  readonly takeoffQuantityCleared$: Observable<Action>;
  readonly takeoffStarted$: Observable<ActiveTakeoff>;

  // Shared Events
  takeoffStarted(
    catalog: Catalog,
    description: string,
    itemId: string,
    itemType: string,
    manufacturer: string,
    measureType: ItemMeasureType
  ) {
    this.store.dispatch(
      TakeoffActions.startTakeoff({ catalog, description, itemId, itemType, manufacturer, measureType })
    );
  }

  takeoffFinished() {
    this.store.dispatch(TakeoffActions.endTakeoff());
  }

  takeoffLaborLoaded() {}

  takeoffPriceLoaded() {}

  // Commands
  updateTakeoffCount(count: number) {
    this.store.dispatch(TakeoffActions.updateTakeoffCount({ count }));
  }

  updateTakeoffLength(length: number) {
    this.store.dispatch(TakeoffActions.updateTakeoffLength({ length }));
  }

  cancelTakeoff() {
    this.store.dispatch(TakeoffActions.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(TakeoffActions.commitTakeoff());
  }

  constructor(private actions$: Actions, private store: Store<any>) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff).pipe(filter((takeoff) => !!takeoff));

    this.takeoffCount$ = this.store.select(TakeoffQuery.getTakeoffCount).pipe(
      filter((count) => count !== undefined),
      distinctUntilChanged()
    );
    this.takeoffLength$ = this.store.select(TakeoffQuery.getTakeoffLength).pipe(
      filter((length) => length !== undefined),
      distinctUntilChanged()
    );

    this.measureTypeChanged$ = this.actions$.pipe(ofType(TakeoffActions.measureTypeSelected));

    this.takeoffFinished$ = this.actions$.pipe(ofType(TakeoffActions.takeoffPanelClosed, TakeoffActions.endTakeoff));

    this.takeoffStarted$ = this.actions$
      .pipe(ofType(TakeoffActions.startTakeoff))
      .pipe(switchMap(() => this.store.select(TakeoffQuery.getActiveTakeoff).pipe(take(1))));

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(TakeoffActions.takeoffCountCleared, TakeoffActions.takeoffLengthCleared)
    );
  }
}
