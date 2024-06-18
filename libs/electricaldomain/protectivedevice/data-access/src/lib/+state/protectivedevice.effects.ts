import { Injectable, inject } from '@angular/core';
import { Actions, act, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetCombinationResponse, GetFilteredResponse } from './protectivedevice.models';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private protectivedeviceService$ = inject(ProtectivedeviceService);

  getFiltered$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getFiltered),
      switchMap((action) => {
        return this.protectivedeviceService$.getFiltered(action.getFilteredRequest).pipe(
          map((response: GetFilteredResponse) => {
            // console.log("response: " + response);
            return ProtectivedeviceActions.getFilteredSuccess({ getFilteredResponse: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(ProtectivedeviceActions.getFilteredFailure({ error }));
          })
        );
      })
    )
  );

  getCombination$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getCombination),
      switchMap((action) => {
        return this.protectivedeviceService$.getCombination(action.getCombinationRequest).pipe(
          map((response: GetCombinationResponse) => {
            // console.log("response: " + response);
            return ProtectivedeviceActions.getCombinationSuccess({ getCombinationResponse: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(ProtectivedeviceActions.getCombinationFailure({ error }));
          })
        );
      })
    )
  );

  getDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getDevice),
      switchMap((action) => {
        return this.protectivedeviceService$.getDevice(action.getDeviceRequest).pipe(
          map((response: DeviceData) => {
            // console.log("response: " + response);
            return ProtectivedeviceActions.getDeviceSuccess({ getDeviceResponse: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(ProtectivedeviceActions.getDeviceFailure({ error }));
          })
        );
      })
    )
  );
}
