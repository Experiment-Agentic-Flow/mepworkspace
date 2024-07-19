import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { QuantityTakeoffService } from "../services/quantity-takeoff.service";
import { Store } from "@ngrx/store";
import * as quantityTakeoffQuery from './quantity-takeoff.selectors';
import { OriginType, QuantityTakeoffItem } from "@hcworkspace/livecount/quantity-takeoff/model";
import { of } from 'rxjs';
import { StateService } from "../application-services/state.service";

@Injectable()
export class QuantityTakeoffEffects {

  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private store: Store,
    private stateService: StateService,
  ) { }

  addTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffAction.commitQuantityTakeoff),
      withLatestFrom(this.store.select(quantityTakeoffQuery.getQuantityTakeoff), this.stateService.selectedEstimateId$),
      switchMap(([_, state, estimateId]) => {
            const takeoffItem = state as QuantityTakeoffItem;
            takeoffItem.estimateId = estimateId;
            takeoffItem.origin = OriginType.manual.toString();
            return this.quantityTakeoffService.addTakeoffItem(takeoffItem).pipe(
              map((data) => {
                return QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: data });
              }),
              catchError((error) => {
                return of(QuantityTakeoffAction.quantityTakeoffCommitFailure());
              })
            );
      })
    ));

}