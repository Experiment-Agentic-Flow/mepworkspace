import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap, catchError } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  mergeMapHubToAction,
  SIGNALR_HUB_UNSTARTED,
  startSignalRHub,
  createReconnectEffect,
  HubAction,
  findHub,
  hubNotFound,
} from 'ngrx-signalr';
import { MepAuthenticateFacade } from 'libs/shared/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade';

@Injectable()
export class NotificationEffects {
  userId: string;
  authToken: string;

  constructor(private actions$: Actions<HubAction>, private mepAuthenticationFacade: MepAuthenticateFacade) {
    this.mepAuthenticationFacade.userId$.subscribe((x) => (this.userId = x));
    this.mepAuthenticationFacade.token$.subscribe((x) => (this.authToken = x));
  }

  @Effect({ dispatch: false })
  initRealtime$ = this.actions$.pipe(
    ofType(SIGNALR_HUB_UNSTARTED),
    mergeMapHubToAction(({ hub }) => {
      const extendedOptions = {
        qs: {
          userId: this.userId,
          SessionToken: this.authToken,
        },
      };

      hub.extendedOptions = extendedOptions;
      hub.start();

      const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
        switchMap((x) => {
          console.log(x);
          //return createAction(x);
          return of(true);
        })
      );

      return combineLatest([whenEvent$, of(startSignalRHub(hub))]);
    })
  );

  @Effect()
  sendEvent$ = this.actions$.pipe(
    ofType(''), // TODO : create a custom action
    mergeMap(({ params }) => {
      const hubName = environment.notificationsSettings.notificationsHubName;
      const hub = findHub(hubName);
      if (!hub) {
        return of(hubNotFound({ hubName }));
      }

      // TODO : send event to the hub
      return hub.send('SendMessageToUser', params).pipe(
        map((_) => {}),
        catchError((error) => of(true))
      );
    })
  );

  @Effect({ dispatch: false })
  whenDisconnected$ = createReconnectEffect(this.actions$, 5 * 1000);
}
