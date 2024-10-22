import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, EMPTY, map, merge, mergeMap, of, withLatestFrom } from "rxjs";
import { versionDrawingsSignalrConnected, versionDrawingsSignalrDisconnected, versionDrawingsSignalrError, versionDrawingsSignalrHubFailedToStart, versionDrawingsSignalrHubUnstarted, versionDrawingsSignalrReconnected, versionDrawingsSignalrReconnecting, versionDrawingsStartSignalRHub, versionDrawingsStopSignalRHub } from "./version-drawings-signalr.actions";
import { createHub, mergeMapHubToAction, SignalRStates, stopSignalRHub } from "ngrx-signalr-core";
import { orchestrateCopyAnnotationsToNewDrawing, orchestrateCopyAnnotationsToNewDrawingsCompleted } from "../version-drawings/version-drawings.actions";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

export const ngrxSignalrEffects = {    
  createHub,
  mergeMapHubToAction,
  stopSignalRHub
};
@Injectable()
export class VersionDrawingsSignalREffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingSagaHub
  ) {}

  /**
     * Automatically create a new SignalR hub (then set hub state to `unstarted` by default).
     */
  createHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsToNewDrawing),
      withLatestFrom(this.estimatesFacade.selectedEstimateId$),
      map(([action, estimateId]) => {

        const hubName = this.versionDrawingSagaHub.hubName;
        const hubUrl = `${this.versionDrawingSagaHub.url}?estimateId=${estimateId}`;

        const hub = ngrxSignalrEffects.createHub(
          hubName,
          hubUrl,
          null, // currently no special options
          true, // automatic reconnect = true
          null // currently no extra protocol
        );

        if (!hub) {
          return versionDrawingsSignalrError({
            hubName: hubName,
            url: hubUrl,
            error: "Unable to create SignalR hub...",
          });
        }

        return versionDrawingsSignalrHubUnstarted({ hubName: hub.hubName, url: hub.url });
      })
    )
  );

  /**
   * Listen to every change on the SignalR hub.
   * Listen to start result (success/fail).
   * Listen to change connection state (connected, disconnected).
   * Listen to hub error.
   */
  beforeStartHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(versionDrawingsSignalrHubUnstarted),
      ngrxSignalrEffects.mergeMapHubToAction(({ hub, action }) => {
        const start$ = hub.start$.pipe(
          mergeMap((_) => EMPTY),
          catchError((error) =>
            of(
              versionDrawingsSignalrHubFailedToStart({
                hubName: action.hubName,
                url: action.url,
                error,
              })
            )
          )
        );

        const state$ = hub.state$.pipe(
          mergeMap((state) => {
            if (state === SignalRStates.connected) {
              return of(
                versionDrawingsSignalrConnected({
                  hubName: action.hubName,
                  url: action.url,
                  connectionId: hub.connectionId,
                })
              );
            }
            if (state === SignalRStates.disconnected) {
              return of(
                versionDrawingsSignalrDisconnected({
                  hubName: action.hubName,
                  url: action.url,
                })
              );
            }
            if (state === SignalRStates.reconnecting) {
              return of(
                versionDrawingsSignalrReconnecting({
                  hubName: action.hubName,
                  url: action.url,
                })
              );
            }
            if (state === SignalRStates.reconnected) {
              return of(
                versionDrawingsSignalrReconnected({
                  hubName: action.hubName,
                  url: action.url,
                })
              );
            }
            return EMPTY;
          })
        );

        const error$ = hub.error$.pipe(
          map((error) =>
            versionDrawingsSignalrError({ hubName: action.hubName, url: action.url, error })
          )
        );

        return merge(start$, state$, error$);
      })
    )
  );

  /**
   * Automatically start hub based on actions dispatched.
   */
  startHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(versionDrawingsStartSignalRHub),
      ngrxSignalrEffects.mergeMapHubToAction(({ hub }) => {
        return hub.start().pipe(
          mergeMap((_) => EMPTY),
          catchError((error) =>
            of(versionDrawingsSignalrError({ hubName: hub.hubName, url: hub.url, error }))
          )
        );
      })
    )
  );

  /**
   * Automatically stop hub based on actions dispatched.
   */
  stopHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(versionDrawingsStopSignalRHub),
      ngrxSignalrEffects.mergeMapHubToAction(({ hub }) => {
        return hub.stop().pipe(
          mergeMap((_) => EMPTY),
          catchError((error) =>
            of(versionDrawingsSignalrError({ hubName: hub.hubName, url: hub.url, error }))
          )
        );
      })
    )
  );

  /**
   * Once a batch versioning is complete, we want to disconnect the SignalR hub.
   */
  versionDrawingsCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsToNewDrawingsCompleted),
      withLatestFrom(this.estimatesFacade.selectedEstimateId$),
      map(([_, estimateId]) => {
        const hub = {
          url: `${this.versionDrawingSagaHub.url}?estimateId=${estimateId}`,
          hubName: this.versionDrawingSagaHub.hubName,
        };

        return ngrxSignalrEffects.stopSignalRHub(hub); // this dispatches signalrDisconnected;
      })
    )
  );
}

