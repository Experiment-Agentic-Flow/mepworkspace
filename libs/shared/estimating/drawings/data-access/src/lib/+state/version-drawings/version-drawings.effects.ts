import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  findHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, filter, map, merge, of, switchMap, withLatestFrom } from "rxjs";
import { 
  orchestrateCopyAnnotationsToNewDrawingsError, 
  orchestrateCopyAnnotationsToNewDrawingsStarted, 
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsCancelStarted,
  orchestrateCopyAnnotationsCancelError,
} from '../version-drawings/version-drawings.actions';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { VersionDrawingsService } from "../../services/version-drawings.service";
import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { versionDrawingsSignalrConnected, versionDrawingsSignalrHubUnstarted, versionDrawingsStartSignalRHub } from "../version-drawings-signalr/version-drawings-signalr.actions";
import { VersionDrawingsFacade } from "./version-drawings.facade";
import { createDrawingVersionSuccess } from "../drawings.actions";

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
      ofType(versionDrawingsSignalrConnected),
      withLatestFrom(this.versionDrawingsFacade.newRequests$),
      switchMap(([action, newRequests]) => {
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
