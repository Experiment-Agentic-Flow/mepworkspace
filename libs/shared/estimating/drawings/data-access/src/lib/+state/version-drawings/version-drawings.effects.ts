import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  HubAction,
  signalrHubUnstarted,
  startSignalRHub,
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
} from '../version-drawings/version-drawings.actions';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { VersionDrawingsService } from "../../services/version-drawings.service";
import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class VersionDrawingsEffects {
  constructor(
    private actionsHub$: Actions<HubAction>,
    private actions$: Actions,
    private versionDrawingsService: VersionDrawingsService,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub
) { }

  cancelVersionDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsCancelRequested),
      // withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap((action) => {
        const versionDrawingRequest = {
          correlationId: action.correlationId,
          estimateId: action.estimateId,
        };
        if(action.correlationId)
        {
          return this.versionDrawingsService.orchestrateCopyAnnotationsCancelRequested(action.correlationId, action.estimateId).pipe(
            map(_ => {
              return orchestrateCopyAnnotationsCancelSuccess({ correlationId: action.correlationId });
            }),
            catchError(() => {
              return of(orchestrateCopyAnnotationsCancelFailed({ correlationId: action.correlationId }));
            })
          );
        }
        else {
          return of(orchestrateCopyAnnotationsCancelSuccess({}));
        }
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
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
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

          const onVersionDrawingCancelled$ = hub
          .on<{ correlationId}>(
            'VersionDrawingCancelled'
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
              return orchestrateCopyAnnotationsToNewDrawingRequestError({correlationId: result.correlationId});
            })
          );

        return merge(
          onVersionDrawingSuccess$,
          onVersionDrawingError$,
          onSwapDrawingsError$,
          onVersionDrawingCancelled$,
          onSagaCancelled$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

};
