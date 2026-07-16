import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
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
import { of } from 'rxjs';
import { filter, mergeMap, switchMap, take, tap } from 'rxjs/operators';
import { LcMessageProtocolProvider } from '../lc-message.protocol';
import * as LiveCountMessageActions from './livecount-message.actions';
import { LiveCountMessageFacade } from './livecount-message.facade';
import { LiveCountMessageSender } from './livecount-message.sender';
import { LiveCountMessageName } from './models/livecount-message-names';

@Injectable()
export class LiveCountMessageEffects {
  private readonly actions$ = inject(Actions);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly lcMessageProtocolProvider = inject(LcMessageProtocolProvider);
  private readonly livecountMessageFacade = inject(LiveCountMessageFacade);
  private readonly livecountMessageSender = inject(LiveCountMessageSender);
  private readonly logger = inject(Logger);
  private readonly store = inject(Store);

  private initializedSender = false;

  private readonly loginStabilized$ = toObservable(this.livecountMessageFacade.loginStabilized);
  private readonly sessionToken = toSignal(this.authenticateApi.sessionToken$);

  private readonly sessionSupportsLcMessage = computed(() => {
    const sessionToken = this.sessionToken();
    if (!sessionToken || !sessionToken.uuid || !sessionToken.accessToken) {
      return false;
    }

    if (sessionToken.idToken) {
      // if is standalone browser app then don't register message handler
      return;
    }

    const now = new Date();
    const expires = new Date(sessionToken.expires);

    if (expires <= now) {
      return false;
    }

    return true;
  });

  constructor() {
    let disposeHandler: () => void;
    effect(() => {
      disposeHandler?.();

      if (this.sessionSupportsLcMessage()) {
        const protocol = this.lcMessageProtocolProvider.protocol();
        untracked(() => {
          disposeHandler = protocol.addMessageHandler();
        });
      }
    });
  }

  ready$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LiveCountMessageActions.ready),
      mergeMap(() => {
        if (!this.initializedSender) {
          this.livecountMessageSender.initialize((message) => {
            this.store.dispatch(LiveCountMessageActions.sendMessage({ message }));
          });
          this.initializedSender = true;
        }

        this.livecountMessageFacade.disconnected.set(false);

        const connectionReadyAction = LiveCountMessageActions.sendMessage({
          message: {
            action: LiveCountMessageName.connectionReady,
            actionParams: {},
          },
        });

        if (this.livecountMessageFacade.loginStabilized()) {
          this.logger.log('LC Message: Login is already stabilized. Sending connectionReady message.');
          return of(connectionReadyAction);
        }

        this.logger.log('LC Message: Login is not yet stabilized.');

        return this.loginStabilized$.pipe(
          filter(Boolean),
          take(1),
          mergeMap(() => {
            this.logger.log('LC Message: Login stabilized now. Sending connectionReady message.');
            return of(connectionReadyAction);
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
          LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.scaleChanged,
              actionParams: { drawingId },
            },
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
          LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId, deleted: true, message: '' },
            },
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
            LiveCountMessageActions.sendMessage({
              message: {
                action: LiveCountMessageName.setDrawingDeleted,
                actionParams: { drawingId, deleted: true, message: '' },
              },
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
          LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: {
                drawingId: inactiveVersionId,
                deleted: true,
                message: 'Drawing became an inactive version after drawing compare.',
              },
            },
          })
        );
      })
    )
  );

  setNewLayerStyle$ = createEffect(() =>
    // TODO: not related to LC Message, move to another effects file
    this.actions$.pipe(
      ofType(createCompanyStyleForNewLayerSuccess, createJobStyleForNewLayerSuccess),
      mergeMap(({ style, layerId, layerName }) => {
        return of(setLayerStyle({ styleId: style.id, layerId, layerName }));
      })
    )
  );

  setActiveStyleForNewLayer$ = createEffect(() =>
    // TODO: not related to LC Message, move to another effects file
    this.actions$.pipe(
      ofType(setLayerStyleSuccess),
      mergeMap(({ styleId }) => {
        return of(setActiveStyle({ styleId }));
      })
    )
  );

  sendMessage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LiveCountMessageActions.sendMessage),
        tap(({ message }) => {
          if (!this.sessionSupportsLcMessage()) {
            return;
          }

          this.lcMessageProtocolProvider.protocol().sendMessage(message);
        })
      ),
    { dispatch: false }
  );
}
