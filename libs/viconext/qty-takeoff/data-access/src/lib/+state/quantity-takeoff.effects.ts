import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { QuantityTakeoffService } from "../services/quantity-takeoff.service";
import { Store } from "@ngrx/store";
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';
import { QuantityTakeoffItem } from "@hcworkspace/viconext/qty-takeoff/model";
import { of } from 'rxjs';
import { StateService } from "@hcworkspace/viconext/qty-takeoff/feature";

@Injectable()
export class QuantityTakeoffEffects {

  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private store: Store,
    private featureStateService: StateService
  ) { }

  addTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffAction.commitQuantityTakeoff),
      withLatestFrom(this.store.select(quantityTakeoffQuery.getQuantityTakeoff)),
      switchMap(([_, state]) => {
        return this.featureStateService.selectedEstimateId$.pipe(
          switchMap((estimateId) => {
            const takeoffItem = state as QuantityTakeoffItem;
            takeoffItem.estimateId = estimateId;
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
        );
      })
    ));
}