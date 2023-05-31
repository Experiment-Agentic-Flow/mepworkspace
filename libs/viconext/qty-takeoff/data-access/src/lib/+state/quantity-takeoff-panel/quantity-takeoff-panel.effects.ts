import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import { catchError, map, mapTo, mergeMap, switchMap } from 'rxjs/operators';
import { QuantityTakeoffService } from "../../services/quantity-takeoff.service";

@Injectable()
export class QuantityTakeoffPanelEffects {

    constructor(
        private actions$: Actions,
        private quantityTakeoffService: QuantityTakeoffService,
        
      ) {}

    addTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffAction.commitQuantityTakeoff),
     switchMap((_action) => {
        return this.quantityTakeoffService.addTakeoffItem(_action.value).pipe(
          map((data) => {
            return QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: data });
          }),
        //   catchError((error) => {
        //     return of(LabEqActions.UserRateColumnAddError(error));
        //   })
        );
     })
    )
  );
}