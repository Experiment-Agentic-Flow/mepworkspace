import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  findHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, filter, map, merge, of, switchMap } from "rxjs";
import {
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsError,
  orchestrateCopyAnnotationsToNewDrawingsStarted,
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsCancelFailed,
  orchestrateCopyAnnotationsCancelStarted,
  orchestrateCopyAnnotationsCancelError,
} from '../version-drawings/version-drawings.actions';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { VersionDrawingsService } from "../../services/version-drawings.service";
import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { versionDrawingsSignalrHubUnstarted, versionDrawingsStartSignalRHub } from "../version-drawings-signalr/version-drawings-signalr.actions";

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
      switchMap((action) => {
        var versionDrawingRequests = action.versionDrawingRequests;
        return this.versionDrawingsService.orchestrateCopyAnnotationsToNewDrawing(action.versionDrawingRequests)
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
        );
      })
    )
  );

};
