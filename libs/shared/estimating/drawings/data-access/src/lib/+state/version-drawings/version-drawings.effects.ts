import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  createHub,
  createSignalRHub,
  findHub,
  SignalRStates,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, distinctUntilChanged, filter, map, merge, mergeMap, of, switchMap, take, withLatestFrom } from "rxjs";
import { 
  orchestrateCopyAnnotationsToNewDrawingsError, 
  orchestrateCopyAnnotationsToNewDrawingsStarted, 
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsCancelStarted,
  orchestrateCopyAnnotationsCancelError,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
} from '../version-drawings/version-drawings.actions';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { VersionDrawingsService } from "../../services/version-drawings.service";
import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { versionDrawingsCreateSignalRHub, versionDrawingsSignalrConnected, versionDrawingsSignalrError, versionDrawingsSignalrHubUnstarted, versionDrawingsStartSignalRHub, versionDrawingsStopSignalRHub } from "../version-drawings-signalr/version-drawings-signalr.actions";
import { VersionDrawingsFacade } from "./version-drawings.facade";
import { createDrawingVersionSuccess } from "../drawings.actions";
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ngrxSignalrEffects } from "../version-drawings-signalr/version-drawings-signalr.effects";

export const ngrxSignalr = {
  switchMapHubToAction,
  versionDrawingsStartSignalRHub,
  findHub,
};

@Injectable()
export class VersionDrawingsEffects {
  constructor(
    private actions$: Actions,
    private versionDrawingsService: VersionDrawingsService,
    private versionDrawingsFacade: VersionDrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub
) { }

  cancelVersionDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsCancelRequested),
      switchMap((action) => {
        const versionDrawingRequest = {
          correlationIds: action.correlationIds,
          estimateId: action.estimateId,
        };
        return this.versionDrawingsService.orchestrateCopyAnnotationsCancelRequested(action.correlationIds, action.estimateId).pipe(
          map(_ => {
            return orchestrateCopyAnnotationsCancelStarted({ correlationIds: action.correlationIds });
          }),
          catchError(() => {
            return of(orchestrateCopyAnnotationsCancelError());
          })
        );
      })
    )
  );

  orchestrateCopyAnnotationsToNewDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsToNewDrawing),
      withLatestFrom(this.estimatesFacade.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        const hubName = this.versionDrawingsSagaHub.hubName;
        const hubUrl = `${this.versionDrawingsSagaHub.url}?estimateId=${estimateId}`;
        
        let hub = findHub({
          hubName: hubName,
          url: hubUrl,
        });

        if(!hub){
          return of(versionDrawingsCreateSignalRHub(
            {
              hubName: hubName,
              url: hubUrl,
            }
          ))
        }
        else{
          //hub.start();
          return this.versionDrawingsFacade.versionDrawingHubStatuses$.pipe(
            take(1),
            map(hubStatuses => {
              const hubStatus = hubStatuses.filter((hs) => hs.hubName === hubName && hs.url === hubUrl)[0]
              if (hubStatus.state === SignalRStates.disconnected) {
                return versionDrawingsSignalrHubUnstarted({hubName: hubName, url: hubUrl});
              }
            })
          );
        }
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
          url: `${this.versionDrawingsSagaHub.url}?estimateId=${estimateId}`,
          hubName: this.versionDrawingsSagaHub.hubName,
        };

        return versionDrawingsStopSignalRHub(hub); // this dispatches signalrDisconnected;
      })
    )
  );


  versionDrawingsSignalrConnected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(versionDrawingsSignalrConnected),
      withLatestFrom(this.versionDrawingsFacade.newRequests$),
      distinctUntilChanged(([prev, prevReq], [curr, currReq]) => {
        return (prev.connectionId === curr.connectionId) && (prevReq === currReq);
      }),
      switchMap(([action, newRequests]) => {
        console.log(action);
        console.log(newRequests);
        var versionDrawingRequests = newRequests;
        return this.versionDrawingsService.orchestrateCopyAnnotationsToNewDrawing(versionDrawingRequests)
          .pipe(
            map(_ => {
              return orchestrateCopyAnnotationsToNewDrawingsStarted({versionDrawingRequests});
            }),
            catchError(() => {
              return of(orchestrateCopyAnnotationsToNewDrawingsError());
            })
          );
      })
    )
  );

  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully),
      withLatestFrom(this.versionDrawingsFacade.requestsInProgress$),
      map(([action, requestsInProgress]) => {
        const requestInProgress = requestsInProgress.find(r => r.correlationId === action.correlationId);
        return createDrawingVersionSuccess({
          activeVersionId: requestInProgress.originalDrawingId,
          inactiveVersionId: requestInProgress.revisedDrawingId,
        });
      })
    )
  );

  listenToVersionDrawingEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(versionDrawingsSignalrHubUnstarted),
      filter((action) => action.hubName === this.versionDrawingsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onVersionDrawingSuccess$ = hub
          .on<{ correlationId}>(
            'VersionDrawingCompleted'
          )
          .pipe(
            map((result) => {
              return orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({correlationId: result.correlationId});
            })
          );

        const onVersionDrawingError$ = hub
          .on<{ correlationId}>(
            'SaveOverlayError'
          )
          .pipe(
            map((result) => {
              return orchestrateCopyAnnotationsToNewDrawingRequestError({correlationId: result.correlationId});
            })
          );

        const onSwapDrawingsError$ = hub
          .on<{ correlationId}>(
            'SwapDrawingsError'
          )
          .pipe(
            map((result) => {
              return orchestrateCopyAnnotationsToNewDrawingRequestError({correlationId: result.correlationId});
            })
          );

          const onCompareDrawingsError$ = hub
          .on<{ correlationId}>(
            'CompareDrawingsError'
          )
          .pipe(
            map((result) => {
              return orchestrateCopyAnnotationsToNewDrawingRequestError({correlationId: result.correlationId});
            })
          );

          const onSagaCancelled$ = hub
          .on<{ correlationId}>(
            'SagaCancelled'
          )
          .pipe(
            map((result) => {
              return orchestrateCopyAnnotationsCancelSuccess({correlationId: result.correlationId});
            })
          );

        return merge(
          onVersionDrawingSuccess$,
          onVersionDrawingError$,
          onSwapDrawingsError$,
          onSagaCancelled$,
          onCompareDrawingsError$,
          of(ngrxSignalr.versionDrawingsStartSignalRHub(hub))
        ); // dispatches signalrConnected (see version-drawings-signalr.effects.ts)
      })
    )
  );

};
