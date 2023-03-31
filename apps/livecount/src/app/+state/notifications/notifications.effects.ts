import { Injectable, NgZone } from '@angular/core';
import { updateAnnotationScaleSuccess } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DrawingsActionTypes,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { setLayerStyle, setLayerStyleSuccess } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  createCompanyStyleForNewLayerSuccess,
  createJobStyleForNewLayerSuccess,
  setActiveStyle,
} from '@hcworkspace/shared/estimating/annotation-styles/data-access';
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
import { filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { ReceivedNotificationMessage } from './models/notification-message';
import * as NotificationsActions from './notifications.actions';
import { NotificationsHandler } from './notifications.handler';
import { NotificationsSender } from './notifications.sender';

export const ngrxSignalr = {
  findHub,
  mergeMapHubToAction,
  startSignalRHub,
};

export const notificationsSettings = {
  hubName: environment.notificationsSettings.notificationsHubName,
  url: environment.notificationsSettings.notificationsURI,
};

@Injectable()
export class NotificationEffects {
  private initializedSender = false;

  constructor(
    private actions$: Actions<HubAction>,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private ngZone: NgZone,
    private notificationsHandler: NotificationsHandler,
    private notificationsSender: NotificationsSender,
    private store: Store<any>
  ) {}

  hubUnstarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED), // dispatched when hub is created
      ngrxSignalr.mergeMapHubToAction(({ hub }) => {
        const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
          map((strMessage: string) => {
            const message = JSON.parse(strMessage) as ReceivedNotificationMessage;

            console.debug('%c ReceiveMessageToUser', 'background: #222; color: pink', message);

            // This SignalR callback is not handled by Zone, so we need to use ngZone.run() to make
            // the asynchronous operation callback in the Angular zone and trigger change detection
            // automatically (without this there are warnings on route changes).
            // see: https://angular.io/guide/zone#ngzone-run-and-runoutsideofangular
            this.ngZone.run(() => {
              this.notificationsHandler.handle(message);
            });

            return NotificationsActions.receivedMessage(message);
          })
        );

        const hubStart$ = combineLatest([
          this.mepAuthenticationFacade.userId$.pipe(filter((userId) => Boolean(userId))),
          this.mepAuthenticationFacade.token$.pipe(filter((token) => Boolean(token))),
        ]).pipe(
          map(([userId, authToken]) => {
            const extendedOptions: SignalRExtendedConnectionOptions = {
              qs: {
                userId,
                authToken,
              },
            };

            hub.extendedOptions = extendedOptions;

            return ngrxSignalr.startSignalRHub(hub);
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
        if (!this.initializedSender) {
          this.notificationsSender.initialize((message) => {
            this.store.dispatch(NotificationsActions.sendMessage(message));
          });
          this.initializedSender = true;
        }
        return of(
          NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.connectionReady,
            actionParams: {},
          })
        );
      })
    )
  );

  sendScaleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAnnotationScaleSuccess),
      mergeMap(({ drawingId }) => {
        return of(
          NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.scaleChanged,
            actionParams: { drawingId },
          })
        );
      })
    )
  );

  sendDrawingDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawingSuccess>(DrawingsActionTypes.DeleteDrawingSuccess),
      mergeMap(({ drawingId }) => {
        return of(
          NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: { drawingId, deleted: true, message: '' },
          })
        );
      })
    )
  );

  sendDrawingsDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType<DeleteDrawingsSuccess>(DrawingsActionTypes.DeleteDrawingsSuccess),
      switchMap(({ drawingIds }) => {
        const actions = [];
        drawingIds.forEach((drawingId) => {
          actions.push(
            NotificationsActions.sendMessage({
              action: NOTIFICATION_COMMANDS.setDrawingDeleted,
              actionParams: { drawingId, deleted: true, message: '' },
            })
          );
        });

        return actions;
      })
    )
  );

  setNewLayerStyle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createCompanyStyleForNewLayerSuccess, createJobStyleForNewLayerSuccess),
      mergeMap(({ style, layerId, layerName }) => {
        return of(setLayerStyle({ styleId: style.id, layerId, layerName }));
      })
    )
  );

  setActiveStyleForNewLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setLayerStyleSuccess),
      mergeMap(({ styleId }) => {
        return of(setActiveStyle({ styleId }));
      })
    )
  );

  sendMessageToUser$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NotificationsActions.sendMessage),
        withLatestFrom(this.mepAuthenticationFacade.userId$),
        mergeMap(([message, userId]) => {
          console.debug('%c SendMessageToUser', 'background: #222; color: cyan', message);

          const { hubName, url } = notificationsSettings;
          const hub = ngrxSignalr.findHub(hubName, url);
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
