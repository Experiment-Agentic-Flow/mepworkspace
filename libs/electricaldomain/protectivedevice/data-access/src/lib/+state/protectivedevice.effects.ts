import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { catchError, map, of, switchMap } from 'rxjs';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private protectivedeviceService$ = inject(ProtectivedeviceService);
  private navigationService$ = inject(ProtectivedeviceSelectorNavigationService);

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

  getCombinationOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getCombinationOptions),
      switchMap((action) => {
        return this.protectivedeviceService$.getCombinationOptions(action.projectId, action.ownerId, action.locationId).pipe(
          map((response: DeviceCombinationEntity) => {
            // console.log("response: " + response);
            return ProtectivedeviceActions.getCombinationOptionsSuccess({ deviceCombinationEntity: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(ProtectivedeviceActions.getCombinationOptionsFailure({ error }));
          })
        );
      })
    )
  );

  getDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getDevice),
      switchMap((action) => {
        this.navigationService$.selectionDetailsRetrieved = false;
        return this.protectivedeviceService$.getDevice(action.getDeviceRequest).pipe(
          map((response: DeviceData) => {
            this.navigationService$.selectionDetailsRetrieved = true;
            return ProtectivedeviceActions.getDeviceSuccess(
              { getDeviceResponse: response, deviceType: action.deviceType, isAutoRating: action.isAutoRating, rating: action.rating });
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

  getCurrentlySelectedDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getCurrentlySelectedDevice),
      switchMap((action) => {
        return this.protectivedeviceService$.getDevice(action.getDeviceRequest).pipe(
          map((response: DeviceData) => {
            return ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess(
              { getDeviceResponse: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(ProtectivedeviceActions.getCurrentlySelectedDeviceFailure({ error }));
          })
        );
      })
    )
  );
}
