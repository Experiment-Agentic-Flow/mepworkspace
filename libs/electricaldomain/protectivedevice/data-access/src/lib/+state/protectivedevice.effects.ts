import { Injectable, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import { of } from 'rxjs';
import { catchError, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { selectRouterStateUrl } from 'libs/electricaldomain/common/data-access/src/lib/+state/common.selectors';
import { getClientApplicationName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import {
  ApplyResponse,
  CircuitProtectionDeviceType,
  DeviceCombination,
  DeviceCombinationEntity,
  DeviceCombinationEntityByLocationId,
  NavigationServiceAction,
  ProtectiveDevice,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';
import { EVENT_ED_APPLY_BUTTON_PRESSED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private protectivedeviceService$ = inject(ProtectivedeviceService);
  private facade$ = inject(ProtectivedeviceFacade);
  private webViewService = inject(WebViewService);
  private router = inject(Router);
  private navigationService = inject(ProtectivedeviceSelectorNavigationService);
  private uiConfigReaderService = inject(UiConfigReaderService);
  private aptrinsicService = inject(AptrinsicService);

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
        return this.protectivedeviceService$
          .getCombinationOptions(action.projectId, action.ownerId, action.locationId)
          .pipe(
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
        return this.protectivedeviceService$
          .getCombinationOptionsWithCurrentState(
            action.projectId,
            action.ownerId,
            action.locationId,
            action.currentState
          )
          .pipe(
            map((response: DeviceCombinationEntity) =>
              ProtectivedeviceActions.updateCombinationOptionsSuccess({ deviceCombinationEntity: response })
            ),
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
          return of(
            ProtectivedeviceActions.applyCombinationChangesFailure({ error: 'Device combination is undefined' })
          );
        }
        return this.protectivedeviceService$
          .applyCombinationChanges(action.projectId, action.ownerId, action.locationId, deviceCombination)
          .pipe(
            map((response: ApplyResponse) => {
              const aptrinsicParams: any = {
                AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
                ComponentId: action.ownerId,
                ComponentType: 'Protective Device',
              };
              if (action.triggeredFrom != null) {
                aptrinsicParams.TriggeredFrom = action.triggeredFrom;
              }
              this.aptrinsicService.aptrinsicTrack(EVENT_ED_APPLY_BUTTON_PRESSED, aptrinsicParams);
              return ProtectivedeviceActions.applyCombinationChangesSuccess({ applyResponse: response });
            }),
            catchError((error) => {
              console.log(error);
              alert(error.message);
              return of(ProtectivedeviceActions.applyCombinationChangesFailure({ error }));
            })
          );
      })
    )
  );

  applyCombinationChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.applyCombinationChangesSuccess),
      switchMap((action) => {
        return of(ProtectivedeviceActions.emitCombinationTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
      })
    )
  );

  emitCombinationTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.emitCombinationTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });
        return of(ProtectivedeviceActions.emitCombinationTriggeredEventsSuccess());
      })
    )
  );

  changeDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.changeDevice),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({ error: 'Device combination is undefined' })
          );
        }

        // Remark: we can safely update the protective device only with the pdkey, isAutoRating and rating,
        // because it will be checked and coerced to the correct values when calling updateCombinationOptions.
        const pdkey = {
          manufacturer: action.deviceDataId.manufacturer,
          family: action.deviceDataId.family,
          type: action.deviceDataId.type,
          protection: action.deviceDataId.protection,
        };

        // Get the current device based on type
        const currentDevice =
          action.deviceType === CircuitProtectionDeviceType.Ocpd
            ? deviceCombination.ocpd
            : action.deviceType === CircuitProtectionDeviceType.AddOnRcd
              ? deviceCombination.rcd
              : deviceCombination.afdd;

        const updatedDevice: ProtectiveDevice = {
          ...currentDevice,
          protectiveDeviceType: {
            ...currentDevice?.protectiveDeviceType,
            pdKey: pdkey,
          },
          isAutoRating: action.isAutoRating,
          rating: action.rating,
          manufacturer: null,
          family: null,
          type: null,
          protection: null,
        } as ProtectiveDevice;

        const updatedCombination = this.updateDeviceCombination(deviceCombination, action.deviceType, updatedDevice);

        if (!updatedCombination) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({
              error: `Unknown device type: ${action.deviceType}`,
            })
          );
        }

        return of(
          ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
            projectId: action.projectId,
            ownerId: action.ownerId,
            locationId: action.locationId,
            currentState: updatedCombination,
          })
        );
      })
    )
  );

  changeDeviceUpdateCombinationOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.changeDeviceUpdateCombinationOptions),
      switchMap((action) =>
        of(
          ProtectivedeviceActions.updateCombinationOptions({
            projectId: action.projectId,
            ownerId: action.ownerId,
            locationId: action.locationId,
            currentState: action.currentState,
          })
        )
      )
    )
  );

  addDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.addDevice),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({ error: 'Device combination is undefined' })
          );
        }

        // Remark: we can safely set the protective device as a new ProtectiveDevice with default values,
        // because it will be checked and coerced to the correct values when calling updateCombinationOptions.
        const updatedCombination = this.updateDeviceCombination(
          deviceCombination,
          action.deviceType,
          this.createEmptyDevice()
        );

        if (!updatedCombination) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({
              error: `Unknown device type: ${action.deviceType}`,
            })
          );
        }

        return of(
          ProtectivedeviceActions.updateCombinationOptions({
            projectId: action.projectId,
            ownerId: action.ownerId,
            locationId: action.locationId,
            currentState: updatedCombination,
          })
        );
      })
    )
  );

  removeDevice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProtectivedeviceActions.removeDevice),
      withLatestFrom(this.facade$.deviceCombination$),
      switchMap(([action, deviceCombination]) => {
        if (deviceCombination === undefined) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({ error: 'Device combination is undefined' })
          );
        }

        // Set to null for remove
        const updatedCombination = this.updateDeviceCombination(deviceCombination, action.deviceType, null);

        if (!updatedCombination) {
          return of(
            ProtectivedeviceActions.updateCombinationOptionsFailure({
              error: `Unknown device type: ${action.deviceType}`,
            })
          );
        }

        return of(
          ProtectivedeviceActions.updateCombinationOptions({
            projectId: action.projectId,
            ownerId: action.ownerId,
            locationId: action.locationId,
            currentState: updatedCombination,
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
            return ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess({ getDeviceResponse: response });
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
        return this.protectivedeviceService$
          .getCombinationOptionsForConductor(action.projectId, action.conductorId)
          .pipe(
            map((response: DeviceCombinationEntity) => {
              return ProtectivedeviceActions.getCombinationOptionsForConductorSuccess({
                deviceCombinationEntity: response,
              });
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
            return ProtectivedeviceActions.getBulkCombinationOptionsSuccess({
              getBulkCombinationOptionsResponse: response,
            });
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

  clearProtectiveDeviceStateOnNavigation$ = createEffect(
    () =>
      this.router.events.pipe(
        // Listen for NavigationStart events only:
        filter((event): event is NavigationStart => event instanceof NavigationStart),

        // Get the previous URL from the store and combine it with the navigation event:
        withLatestFrom(this.store.select(selectRouterStateUrl)),

        filter(([event, previousUrl]: [NavigationStart, string]) => {
          // Condition 1: Navigation was triggered by the browser back/forward buttons:
          const isPopState = 'navigationTrigger' in event && event.navigationTrigger === 'popstate';

          if (!isPopState) {
            return false;
          }

          console.log('%cisPopState: %o', 'background: darkblue; color: lightblue', isPopState);

          // Condition 2: The user was previously on a protection page:

          // [componentType]/:projectId/:componentId/[*]protection
          let isProtectionPageMatch = previousUrl.match(/^\/([\w-]+)\/([\w-]+)\/([\w-]+)\/.*protection$/) !== null;

          console.log(
            '%cisProtectionPageMatch(1): %o',
            'background: darkblue; color: lightblue',
            isProtectionPageMatch
          );

          if (isProtectionPageMatch) {
            return true;
          }

          // pd/[pdType]/:projectId/:ownerId/:locationId
          isProtectionPageMatch = previousUrl.match(/^\/pd\/([\w-]+)\/([\w-]+)\/([\w-]+)\/([\w-]+)$/) !== null;

          console.log(
            '%cisProtectionPageMatch(2): %o',
            'background: darkblue; color: lightblue',
            isProtectionPageMatch
          );

          return isProtectionPageMatch;
        }),

        // If the filter passes, dispatch an action to reinitialise the state:
        map(() => {
          // Reset the navigation action to 'Reload' to force a reload of the protective device if
          // the user navigates back to the protection page:
          this.navigationService.action = NavigationServiceAction.Reload;
        })
      ),
    { dispatch: false }
  );

  /**
   * Creates an empty protective device with null/default values.
   * The backend will populate correct values via updateCombinationOptions.
   * @returns Partial protective device with default values
   */
  private createEmptyDevice(): Partial<ProtectiveDevice> {
    return {
      protectiveDeviceType: null,
      isAutoRating: true,
      manufacturer: null,
      family: null,
      type: null,
      protection: null,
    };
  }

  /**
   * Updates the device combination immutably based on the device type.
   * @param deviceCombination The current device combination
   * @param deviceType The type of device to update
   * @param deviceValue The new device value (can be ProtectiveDevice, Partial<ProtectiveDevice>, or null)
   * @returns Updated device combination or null if device type is unknown
   */
  private updateDeviceCombination(
    deviceCombination: DeviceCombination,
    deviceType: CircuitProtectionDeviceType,
    deviceValue: ProtectiveDevice | Partial<ProtectiveDevice> | null
  ): DeviceCombination | null {
    switch (deviceType) {
      case CircuitProtectionDeviceType.Ocpd:
        return { ...deviceCombination, ocpd: deviceValue as ProtectiveDevice | null };
      case CircuitProtectionDeviceType.AddOnRcd:
        return { ...deviceCombination, rcd: deviceValue as ProtectiveDevice | null };
      case CircuitProtectionDeviceType.AddOnAfdd:
        return { ...deviceCombination, afdd: deviceValue as ProtectiveDevice | null };
      default:
        return null;
    }
  }
}
