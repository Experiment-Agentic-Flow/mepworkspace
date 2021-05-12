import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { map, mergeMap, catchError } from 'rxjs/operators';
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

@Injectable()
export class NotificationEffects {
  constructor(private actions$: Actions<HubAction>) {}

  @Effect()
  initRealtime$ = this.actions$.pipe(
    ofType(SIGNALR_HUB_UNSTARTED),
    mergeMapHubToAction(({ hub }) => {
      const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
        map((x) => {
          // TODO : tbd how to handle actions from estimating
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
