import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { createAction, props } from '@ngrx/store';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { combineLatest, merge, of } from 'rxjs';
import { SignalRExtendedConnectionOptions } from 'ngrx-signalr/lib/models';
import {
  mergeMapHubToAction,
  SIGNALR_HUB_UNSTARTED,
  startSignalRHub,
  createReconnectEffect,
  HubAction,
  findHub,
  hubNotFound,
} from 'ngrx-signalr';

import { environment } from '../../../environments/environment';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

interface EstimatingAction {
  action: string,
  actionParams: object
}

@Injectable()
export class NotificationEffects {
  constructor(private actions$: Actions<HubAction>, private mepAuthenticationFacade: MepAuthenticateFacade) { }

  // when hub is created, SIGNALR_HUB_UNSTARTED is dispatched

  initRealtime$ = createEffect(() => this.actions$.pipe(
    ofType(SIGNALR_HUB_UNSTARTED),
    mergeMapHubToAction(({ hub }) => {
      const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
        map((message: string) => {
          // TODO : tbd how to handle actions from estimating
          const payload = JSON.parse(message) as EstimatingAction;
          const action = payload.action
          const actionParams = payload.actionParams;
          console.log(payload);
          console.log(actionParams);

          return createAction(action)();
        })
      );

      const hubStart$ = combineLatest([this.mepAuthenticationFacade.userId$, this.mepAuthenticationFacade.token$]).pipe(
        map(([userId, authToken]) => {
          const extendedOptions: SignalRExtendedConnectionOptions = {
            qs: {
              userId,
              authToken,
            },
          };

          hub.extendedOptions = extendedOptions;

          return startSignalRHub(hub);
        })
      );

      return merge(whenEvent$, hubStart$);
    })
  ));


  // sendEvent$ = createEffect(() => this.actions$.pipe(
  //   ofType(''), // TODO : create a custom action
  //   mergeMap(({ params }) => {
  //     const hubName = environment.notificationsSettings.notificationsHubName;
  //     const hub = findHub(hubName);
  //     if (!hub) {
  //       return hubNotFound({ hubName });
  //     }

  //     // TODO : send event to the hub
  //     return hub.send('SendMessageToUser', params).pipe(
  //       map((_) => {}),
  //       catchError((error) => of(true))
  //     );
  //   })
  // ));


  whenDisconnected$ = createEffect(() => createReconnectEffect(this.actions$, 5 * 1000), { dispatch: false });
}
