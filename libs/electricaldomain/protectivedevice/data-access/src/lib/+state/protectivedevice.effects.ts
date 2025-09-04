import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, filter, withLatestFrom, catchError } from 'rxjs/operators';

import { Store } from '@ngrx/store';
import { ROUTER_NAVIGATION, RouterNavigationAction } from '@ngrx/router-store';

import { Router, NavigationStart } from '@angular/router'; // Import Angular Router classes


import { ApplyResponse, CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceCombinationEntityByLocationId, ProtectiveDevice } from '../../../../../common/data-access/src/lib/common.models';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

@Injectable()
export class ProtectivedeviceEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private protectivedeviceService$ = inject(ProtectivedeviceService);
  private facade$ = inject(ProtectivedeviceFacade);
  private webViewService = inject(WebViewService);
  private router = inject(Router);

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

  // // Selector to get the current router URL from the store
  // private selectRouterUrl = (state: any) => state.router?.state?.url ?? '';

  // This effect will be triggered on every route change
  clearOrderStateOnNavigation$ = createEffect(() =>
    this.router.events.pipe(
      filter((event): event is NavigationStart => event instanceof NavigationStart),

      // You need to get the previous URL and navigation action from the store, so use withLatestFrom
      withLatestFrom(
        this.store.select(state => state.router?.state?.url ?? ''),
        this.actions$.pipe(ofType(ROUTER_NAVIGATION))
      ),
      filter(([event, previousUrl, routerNavigationAction]: [NavigationStart, string, RouterNavigationAction]) => {

        console.log('%cevent: %o', 'background: darkblue; color: lightblue', event);
        console.log('%cpreviousUrl: %o', 'background: darkblue; color: lightblue', previousUrl);
        console.log('%crouterNavigationAction: %o', 'background: darkblue; color: lightblue', routerNavigationAction);

        // Condition 1: Navigation was triggered by the browser back/forward buttons
        const isPopState = 'navigationTrigger' in event && event.navigationTrigger === 'popstate';

        // Condition 2: The user was previously on the order confirmation page
        const wasOnConfirmationPage = previousUrl.includes('/order/confirmation');

        console.log('%cwasOnConfirmationPage: %o', 'background: darkblue; color: lightblue', wasOnConfirmationPage);

        // Return true only if BOTH conditions are met
        return isPopState && wasOnConfirmationPage;
      }),

      // If the filter passes, dispatch our action to clear the state
      map(() => {
        console.log('Navigated away from confirmation page via back button. Clearing order state.');
        return ProtectivedeviceActions.clearOrderConfirmation();
      })
    )
  );
}
