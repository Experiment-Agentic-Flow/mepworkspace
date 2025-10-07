import { Injectable, NgZone, inject } from '@angular/core';
import { LC_MESSAGE_HUB_NAME, LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import {
  HubAction,
  SIGNALR_CONNECTED,
  SIGNALR_DISCONNECTED,
  SIGNALR_ERROR,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_RECONNECTING,
  SignalRExtendedConnectionOptions,
  createReconnectEffect,
  findHub,
  hubNotFound,
  mergeMapHubToAction,
  startSignalRHub,
} from '@hcworkspace/livecount/signalr/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { setLayerStyle, setLayerStyleSuccess } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import {
  createCompanyStyleForNewLayerSuccess,
  createJobStyleForNewLayerSuccess,
  setActiveStyle,
} from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { updateAnnotationScaleSuccess } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { deleteDrawingSuccess, deleteDrawingsSuccess } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, merge, of } from 'rxjs';
import { filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as NotificationsActions from './livecount-message.actions';
import { LiveCountMessageFacade } from './livecount-message.facade';
import { LiveCountMessageHandler } from './livecount-message.handler';
import { LiveCountMessageSender } from './livecount-message.sender';
import { LiveCountMessageName } from './models/livecount-message-names';
import { ReceivedLiveCountMessage } from './models/livecount-messages';

export const ngrxSignalr = {
  findHub,
  mergeMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class LiveCountMessageEffects {
  private readonly actions$ = inject(Actions<HubAction>);
  private readonly lcMessageUri = inject(LC_MESSAGE_URI);
  private readonly logger = inject(Logger);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly ngZone = inject(NgZone);
  private readonly livecountMessageFacade = inject(LiveCountMessageFacade);
  private readonly livecountMessageHandler = inject(LiveCountMessageHandler);
  private readonly notificationsSender = inject(LiveCountMessageSender);
  private readonly store = inject(Store);

  private initializedSender = false;

  hubUnstarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED), // dispatched when hub is created
      ngrxSignalr.mergeMapHubToAction(({ hub }) => {
        const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
          map((strMessage: string) => {
            const message = JSON.parse(strMessage) as ReceivedLiveCountMessage;

            this.logger.debug('%c ReceiveMessageToUser', 'background: #222; color: pink', message);

            // This SignalR callback is not handled by Zone, so we need to use ngZone.run() to make
            // the asynchronous operation callback in the Angular zone and trigger change detection
            // automatically (without this there are warnings on route changes).
            // see: https://angular.io/guide/zone#ngzone-run-and-runoutsideofangular
            this.ngZone.run(() => {
              this.livecountMessageHandler.handle(message);
            });

            return NotificationsActions.receivedMessage(message);
          })
        );

        const hubStart$ = combineLatest([
          this.mepAuthenticateFacade.userId$.pipe(filter((userId) => Boolean(userId))),
          this.mepAuthenticateFacade.token$.pipe(filter((token) => Boolean(token))),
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

        this.livecountMessageFacade.disconnected.set(false);

        return of(
          NotificationsActions.sendMessage({
            action: LiveCountMessageName.connectionReady,
            actionParams: {},
          })
        );
      })
    )
  );

  reconnecting$ = createEffect(
    () =>
      this.actions$.pipe(
        // SIGNALR_RECONNECTING is dispatched when losing connection, and
        // SIGNALR_DISCONNECTED is rarely dispatched
        ofType(SIGNALR_RECONNECTING),
        tap(() => {
          this.livecountMessageFacade.disconnected.set(true);
        })
      ),
    { dispatch: false }
  );

  disconnected$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SIGNALR_DISCONNECTED),
        tap(() => {
          this.livecountMessageFacade.disconnected.set(true);
        })
      ),
    { dispatch: false }
  );

  error$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SIGNALR_ERROR),
        map(({ hubName, url, error }) => {
          this.logger.error(SIGNALR_ERROR, error, {
            extra: {
              hubName,
              url,
              error,
            },
          });
        })
      ),
    { dispatch: false }
  );

  sendScaleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAnnotationScaleSuccess),
      mergeMap(({ drawingId }) => {
        return of(
          NotificationsActions.sendMessage({
            action: LiveCountMessageName.scaleChanged,
            actionParams: { drawingId },
          })
        );
      })
    )
  );

  sendDrawingDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawingSuccess),
      mergeMap(({ drawingId }) => {
        return of(
          NotificationsActions.sendMessage({
            action: LiveCountMessageName.setDrawingDeleted,
            actionParams: { drawingId, deleted: true, message: '' },
          })
        );
      })
    )
  );

  sendDrawingsDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteDrawingsSuccess),
      switchMap(({ drawingIds }) => {
        const actions = [];
        drawingIds.forEach((drawingId) => {
          actions.push(
            NotificationsActions.sendMessage({
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId, deleted: true, message: '' },
            })
          );
        });

        return actions;
      })
    )
  );

  sendDrawingDeletedForInactiveVersion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsEvents.drawingVersionCreated),
      mergeMap(({ inactiveVersionId }) => {
        return of(
          NotificationsActions.sendMessage({
            action: LiveCountMessageName.setDrawingDeleted,
            actionParams: {
              drawingId: inactiveVersionId,
              deleted: true,
              message: 'Drawing became an inactive version after drawing compare.',
            },
          })
        );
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
        withLatestFrom(this.mepAuthenticateFacade.userId$),
        mergeMap(([message, userId]) => {
          const hub = ngrxSignalr.findHub(LC_MESSAGE_HUB_NAME, this.lcMessageUri);
          if (!hub) {
            return of(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: this.lcMessageUri }));
          }

          this.logger.debug('%c SendMessageToUser', 'background: #222; color: cyan', message);

          return hub.send('SendMessageToUser', userId, JSON.stringify(message));
        })
      ),
    { dispatch: false }
  );

  whenDisconnected$ = createReconnectEffect(this.actions$, 5 * 1000);
}
