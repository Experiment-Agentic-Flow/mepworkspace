import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, filter, withLatestFrom, catchError } from 'rxjs/operators';

import { Store } from '@ngrx/store';
import { ROUTER_NAVIGATION, RouterNavigationAction } from '@ngrx/router-store';

import { Router, NavigationStart } from '@angular/router'; // Import Angular Router classes
import { selectRouterStateUrl, selectRouterState } from '../../../../../common/data-access/src/lib/+state/common.selectors';

import { ApplyResponse, CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceCombinationEntityByLocationId, NavigationServiceAction, ProtectiveDevice } from '../../../../../common/data-access/src/lib/common.models';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private protectivedeviceService$ = inject(ProtectivedeviceService);
  private facade$ = inject(ProtectivedeviceFacade);
  private webViewService = inject(WebViewService);
  private router = inject(Router);
  //private navigationService: ProtectivedeviceSelectorNavigationService,
  private navigationService = inject(ProtectivedeviceSelectorNavigationService);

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
        return this.protectivedeviceService$.getCombinationOptionsWithCurrentState(
          action.projectId, action.ownerId, action.locationId, action.currentState).pipe(
            map((response: DeviceCombinationEntity) => ProtectivedeviceActions.updateCombinationOptionsSuccess({ deviceCombinationEntity: response })),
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
              rating: action.rating,
              manufacturer: null,
              family: null,
              type: null,
              protection: null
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
              rating: action.rating,
              manufacturer: null,
              family: null,
              type: null,
              protection: null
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
              rating: action.rating,
              manufacturer: null,
              family: null,
              type: null,
              protection: null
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

  // This effect will be triggered on every route change
  clearProtectiveDeviceStateOnNavigation$ = createEffect(() =>
    this.router.events.pipe(
      filter((event): event is NavigationStart => event instanceof NavigationStart),

      // You need to get the previous URL and navigation action from the store, so use withLatestFrom
      withLatestFrom(
        this.store.select(selectRouterState),
        this.store.select(selectRouterStateUrl)
      ),
      filter(([event, routerState, previousUrl]: [NavigationStart, any, string]) => {

        console.log('%cevent: %o', 'background: darkblue; color: lightblue', event);
        console.log('%crouterState: %o', 'background: darkblue; color: lightblue', routerState);
        console.log('%cpreviousUrl: %o', 'background: darkblue; color: lightblue', previousUrl);

        // Condition 1: Navigation was triggered by the browser back/forward buttons
        const isPopState = 'navigationTrigger' in event && event.navigationTrigger === 'popstate';

        console.log('%cisPopState: %o', 'background: darkblue; color: lightblue', isPopState);

        return isPopState;
      }),

      // If the filter passes, dispatch an action to reinitialise the state
      map(([event, routerState, previousUrl]: [NavigationStart, any, string]) => {

        // Condition 2: The user was previously on the protection page
        // const wasOnProtectionPage = /^\/supply\/[\w-]+\/[\w-]+\/protection$/.test(previousUrl);

        // console.log('%cwasOnProtectionPage: %o', 'background: darkblue; color: lightblue', wasOnProtectionPage);

        // if (wasOnProtectionPage) {
        // console.log('Navigated away from protection page via back button. Clearing protective device state.');
        // return  ProtectivedeviceActions.reinitialiseProtectiveDeviceState();
        // }

        const protectionPageMatch = previousUrl.match(/^\/([\w-]+)\/([\w-]+)\/([\w-]+)\/protection$/);

        console.log('%cprotectionPageMatch: %o', 'background: darkblue; color: lightblue', protectionPageMatch !== null);

        if (protectionPageMatch) {
          // Extract parameters from the URL
          
          const projectId = protectionPageMatch[2];
          console.log('%cprojectId: %o', 'background: darkblue; color: lightblue', projectId);

          const ownerId = protectionPageMatch[3];
          console.log('%cownerId: %o', 'background: darkblue; color: lightblue', ownerId);

          const ownerType = protectionPageMatch[1];
          console.log('%cownerType: %o', 'background: darkblue; color: lightblue', ownerType);

          console.log('Navigated to protection page via back button. Re-establishing protective device state.');
          console.log('Navigated to protection page via back button. Re-establishing protective device state.');

          const locationId = 'OUTPUT';

          this.navigationService.action = NavigationServiceAction.NoAction;

          // return ProtectivedeviceActions.getCombinationOptions({ projectId, ownerId, locationId });

          return ProtectivedeviceActions.reinitialiseProtectiveDeviceState();

          // return { type: 'NO_ACTION' };
        }

        // If conditions are not met, return a no-op action
        return { type: 'NO_ACTION' };
      })
    )
  );
}
