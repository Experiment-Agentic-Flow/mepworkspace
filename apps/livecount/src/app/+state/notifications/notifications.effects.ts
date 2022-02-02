import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  createReconnectEffect,
  findHub,
  HubAction,
  hubNotFound,
  mergeMapHubToAction,
  SIGNALR_CONNECTED,
  SIGNALR_HUB_UNSTARTED,
  startSignalRHub,
} from 'ngrx-signalr';
import { SignalRExtendedConnectionOptions } from 'ngrx-signalr/lib/models';
import { combineLatest, merge, of } from 'rxjs';
import { map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { NotificationMessage } from './models/notification-message';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import * as NotificationsActions from './notifications.actions';

@Injectable()
export class NotificationEffects {
  constructor(
    private actions$: Actions<HubAction>,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    drawingsFacade: DrawingsFacade,
    store: Store<any>
  ) {
    //TODO: move to NotificationSender.initialize
    drawingsFacade.selectedId$.subscribe((drawingId) => {
      store.dispatch(
        NotificationsActions.sendMessage({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId },
        })
      );
    });
  }

  initRealtime$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED), // dispatched when hub is created
      mergeMapHubToAction(({ hub }) => {
        const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
          map((message: string) => {
            // TODO : tbd how to handle actions from estimating
            const payload = JSON.parse(message) as NotificationMessage;

            return NotificationsActions.receivedMessage(payload);
          })
        );

        const hubStart$ = combineLatest([
          this.mepAuthenticationFacade.userId$,
          this.mepAuthenticationFacade.token$,
        ]).pipe(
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
    )
  );

  connected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SIGNALR_CONNECTED),
      mergeMap((_) => {
        return of(
          NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.connectionReady,
            actionParams: {},
          })
        );
      })
    )
  );

  sendMessageToUser$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NotificationsActions.sendMessage),
        withLatestFrom(this.mepAuthenticationFacade.userId$),
        mergeMap(([message, userId]) => {
          const hubName = environment.notificationsSettings.notificationsHubName;
          const url = environment.notificationsSettings.notificationsURI;
          const hub = findHub(hubName, url);
          if (!hub) {
            return of(hubNotFound({ hubName, url }));
          }

          return hub.send('SendMessageToUser', userId, JSON.stringify(message));
        })
      ),
    { dispatch: false }
  );

  whenDisconnected$ = createReconnectEffect(this.actions$, 5 * 1000);
}
