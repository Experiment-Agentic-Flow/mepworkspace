import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { ApplyResponse, CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceCombinationEntityByLocationId, ProtectiveDevice } from '../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private protectivedeviceService$ = inject(ProtectivedeviceService);
  private navigationService$ = inject(ProtectivedeviceSelectorNavigationService);
  private facade$ = inject(ProtectivedeviceFacade);
  private webViewService = inject(WebViewService);

  getFiltered$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getFiltered),
      switchMap((action) => {
        return this.protectivedeviceService$.getFiltered(action.getFilteredRequest).pipe(
          map((response: GetFilteredResponse) => {
            return ProtectivedeviceActions.getFilteredSuccess({ getFilteredResponse: response });
          }),
          catchError((error) => {
            console.log(error);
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
            return ProtectivedeviceActions.getCombinationOptionsSuccess({ deviceCombinationEntity: response });
          }),
          catchError((error) => {
            console.log(error);
            alert(error.message);
            return of(ProtectivedeviceActions.getCombinationOptionsFailure({ error }));
          })
        );
      })
    )
  );

  getCombinationOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.updateCombinationOptions),
      switchMap((action) => {
        this.navigationService$.updateCombinationOptionsIsSuccessful = false;
        return this.protectivedeviceService$.getCombinationOptionsWithCurrentState(
          action.projectId, action.ownerId, action.locationId, action.currentState).pipe(
            map((response: DeviceCombinationEntity) => {
              this.navigationService$.updateCombinationOptionsIsSuccessful = true;
              return ProtectivedeviceActions.updateCombinationOptionsSuccess({ deviceCombinationEntity: response });
            }),
            catchError((error) => {
              console.log(error);
              alert(error.message);
              return of(ProtectivedeviceActions.updateCombinationOptionsFailure({ error }));
            })
          );
      })
    )
  );

  applyCombinationChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.applyCombinationChanges),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(ProtectivedeviceActions.applyCombinationChangesFailure({ error: 'Device combination is undefined' }));
        }
        return this.protectivedeviceService$.applyCombinationChanges(
          action.projectId, action.ownerId, action.locationId, deviceCombination).pipe(
            map(
              (response: ApplyResponse) => ProtectivedeviceActions.applyCombinationChangesSuccess({ applyResponse: response })
            ),
            catchError((error) => {
              console.log(error);
              alert(error.message);
              return of(ProtectivedeviceActions.applyCombinationChangesFailure({ error }));
            })
          )
      })
    )
  );

  applyCombinationChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.applyCombinationChangesSuccess),
      switchMap(
        action => {
          return of(ProtectivedeviceActions.emitCombinationTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
        }
      )
    )
  );

  emitCombinationTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.emitCombinationTriggeredEvents),
      switchMap(
        action => {
          this.webViewService.postMessage({
            type: 'eventsTriggered',
            data: {
              eventIds: action.eventIds
            }
          });
          return of(ProtectivedeviceActions.emitCombinationTriggeredEventsSuccess());
        }
      )
    )
  );

  changeDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.changeDevice),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(ProtectivedeviceActions.updateCombinationOptionsFailure({ error: 'Device combination is undefined' }));
        }

        let pdkey = {
          manufacturer: action.deviceDataId.manufacturer,
          family: action.deviceDataId.family,
          type: action.deviceDataId.type,
          protection: action.deviceDataId.protection,
        };

        // Remark: we can safely update the protective device only with the pdkey, isAutoRating and rating,
        // because it will be checked and coerced to the correct values when calling updateCombinationOptions.
        switch (action.deviceType) {
          case CircuitProtectionDeviceType.Ocpd:
            let updatedOcpd = {
              ...deviceCombination.ocpd,
              protectiveDeviceType: {
                ...deviceCombination.ocpd?.protectiveDeviceType,
                pdKey: pdkey,
              },
              isAutoRating: action.isAutoRating,
              rating: action.rating
            } as ProtectiveDevice;

            deviceCombination.ocpd = updatedOcpd;
            break;
          case CircuitProtectionDeviceType.AddOnRcd:
            let updatedRcd = {
              ...deviceCombination.rcd,
              protectiveDeviceType: {
                ...deviceCombination.rcd?.protectiveDeviceType,
                pdKey: pdkey,
              },
              isAutoRating: action.isAutoRating,
              rating: action.rating
            } as ProtectiveDevice;

            deviceCombination.rcd = updatedRcd;
            break;
          case CircuitProtectionDeviceType.AddOnAfdd:
            let updatedAfdd = {
              ...deviceCombination.afdd,
              protectiveDeviceType: {
                ...deviceCombination.afdd?.protectiveDeviceType,
                pdKey: pdkey,
              },
              isAutoRating: action.isAutoRating,
              rating: action.rating
            } as ProtectiveDevice;

            deviceCombination.afdd = updatedAfdd;
            break;
        }

        return of(ProtectivedeviceActions.updateCombinationOptions({
          projectId: action.projectId, ownerId: action.ownerId, locationId: action.locationId, currentState: deviceCombination
        }));
      })
    )
  );

  addDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.addDevice),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(ProtectivedeviceActions.updateCombinationOptionsFailure({ error: 'Device combination is undefined' }));
        }

        // Remark: we can safely set the protective device as a new ProtectiveDevice with default values,
        // because it will be checked and coerced to the correct values when calling updateCombinationOptions.
        switch (action.deviceType) {
          case CircuitProtectionDeviceType.Ocpd:
            deviceCombination.ocpd = {} as ProtectiveDevice;
            break;
          case CircuitProtectionDeviceType.AddOnRcd:
            deviceCombination.rcd = {} as ProtectiveDevice;
            break;
          case CircuitProtectionDeviceType.AddOnAfdd:
            deviceCombination.afdd = {} as ProtectiveDevice;
            break;
        }

        return of(ProtectivedeviceActions.updateCombinationOptions({
          projectId: action.projectId, ownerId: action.ownerId, locationId: action.locationId, currentState: deviceCombination
        }));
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
            console.log(error);
            alert(error.message);
            return of(ProtectivedeviceActions.getCurrentlySelectedDeviceFailure({ error }));
          })
        );
      })
    )
  );

  getCombinationOptionsForConductor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getCombinationOptionsForConductor),
      switchMap((action) => {
        return this.protectivedeviceService$.getCombinationOptionsForConductor(action.projectId, action.conductorId).pipe(
          map((response: DeviceCombinationEntity) => {
            return ProtectivedeviceActions.getCombinationOptionsForConductorSuccess({ deviceCombinationEntity: response });
          }),
          catchError((error) => {
            console.log(error);
            alert(error.message);
            return of(ProtectivedeviceActions.getCombinationOptionsForConductorFailure({ error }));
          })
        );
      })
    )
  );

  getBulkCombinationOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.getBulkCombinationOptions),
      switchMap((action) => {
        return this.protectivedeviceService$.getBulkCombinationOptions(action.projectId, action.ownerId).pipe(
          map((response: DeviceCombinationEntityByLocationId) => {
            return ProtectivedeviceActions.getBulkCombinationOptionsSuccess({ getBulkCombinationOptionsResponse: response });
          }),
          catchError((error) => {
            console.log(error);
            alert(error.message);
            return of(ProtectivedeviceActions.getBulkCombinationOptionsFailure({ error }));
          })
        );
      })
    )
  );
}
