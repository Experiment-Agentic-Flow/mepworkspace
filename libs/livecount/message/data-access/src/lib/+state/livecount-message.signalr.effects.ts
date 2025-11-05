import { Injectable, NgZone, inject } from '@angular/core';
import {
  HubAction,
  SIGNALR_CONNECTED,
  SIGNALR_DISCONNECTED,
  SIGNALR_ERROR,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_RECONNECTING,
  SignalRExtendedConnectionOptions,
  createReconnectEffect,
  mergeMapHubToAction,
  startSignalRHub,
} from '@hcworkspace/livecount/signalr/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { combineLatest, merge, of } from 'rxjs';
import { filter, map, mergeMap, tap } from 'rxjs/operators';
import * as LiveCountMessageActions from './livecount-message.actions';
import { LiveCountMessageFacade } from './livecount-message.facade';
import { LiveCountMessageHandler } from './livecount-message.handler';
import { ReceivedLiveCountMessage } from './models/livecount-messages';

export const ngrxSignalr = {
  mergeMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class LiveCountMessageSignalrEffects {
  private readonly actions$ = inject(Actions<HubAction>);
  private readonly livecountMessageFacade = inject(LiveCountMessageFacade);
  private readonly livecountMessageHandler = inject(LiveCountMessageHandler);
  private readonly logger = inject(Logger);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly ngZone = inject(NgZone);

  hubUnstarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SIGNALR_HUB_UNSTARTED), // dispatched when hub is created
      ngrxSignalr.mergeMapHubToAction(({ hub }) => {
        const whenEvent$ = hub.on<string>('ReceiveMessageToUser').pipe(
          map((strMessage: string) => {
            const message = JSON.parse(strMessage) as ReceivedLiveCountMessage;

            // This SignalR callback is not handled by Zone, so we need to use ngZone.run() to make
            // the asynchronous operation callback in the Angular zone and trigger change detection
            // automatically (without this there are warnings on route changes).
            // see: https://angular.io/guide/zone#ngzone-run-and-runoutsideofangular
            this.ngZone.run(() => {
              this.logger.debug('%c Handling LC SignalR message', 'background: #222; color: pink', message);
              this.livecountMessageHandler.handle(message);
            });

            return LiveCountMessageActions.receivedMessage(message);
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
      mergeMap(() => {
        return of(LiveCountMessageActions.ready());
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

  whenDisconnected$ = createReconnectEffect(this.actions$, 5 * 1000);
}
