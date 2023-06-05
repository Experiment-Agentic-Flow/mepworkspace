import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { QuantityTakeoffService } from "../services/quantity-takeoff.service";
import { Store } from "@ngrx/store";
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';
import { QuantityTakeoffItem } from "@hcworkspace/viconext/qty-takeoff/model";
import { of } from 'rxjs';

@Injectable()
export class QuantityTakeoffEffects {

  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private store: Store

  ) { }

  addTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffAction.commitQuantityTakeoff),
      withLatestFrom(this.store.select(quantityTakeoffQuery.getQuantityTakeoff)),
      switchMap(([_, state]) => {
        const takeoffItem = state as QuantityTakeoffItem;
        takeoffItem.estimateId = '094c1af3-93f6-4f3b-9b00-e88e7e0f111a';
        console.log('add takeoff $', state, takeoffItem)
        return this.quantityTakeoffService.addTakeoffItem(takeoffItem).pipe(
          map((data) => {
            return QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: data });
          }),
          catchError((error) => {
            return of(QuantityTakeoffAction.quantityTakeoffCommitFailure());
          })
        );
      })
    )
  );
}