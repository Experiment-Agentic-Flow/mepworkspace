import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  createSignalRHub,
  findHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, filter, map, merge, of, switchMap, withLatestFrom } from 'rxjs';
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
} from '../version-drawings/version-drawings.actions';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsFacade } from './version-drawings.facade';
import { createDrawingVersionSuccess } from '../drawings.actions';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class VersionDrawingsEffects {
  constructor(
    private actions$: Actions,
    private versionDrawingsService: VersionDrawingsService,
    private versionDrawingsFacade: VersionDrawingsFacade,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub
  ) {}

  cancelVersionDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsCancelRequested),
      switchMap((action) => {
        const versionDrawingRequest = {
          correlationIds: action.correlationIds,
          estimateId: action.estimateId,
        };
        return this.versionDrawingsService
          .orchestrateCopyAnnotationsCancelRequested(action.correlationIds, action.estimateId)
          .pipe(
            map((_) => {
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
      withLatestFrom(this.versionDrawingsFacade.newRequests$),
      switchMap(([action, newRequests]) => {
        var versionDrawingRequests = newRequests;
        return this.versionDrawingsService.orchestrateCopyAnnotationsToNewDrawing(versionDrawingRequests).pipe(
          map((_) => {
            return orchestrateCopyAnnotationsToNewDrawingsStarted({ versionDrawingRequests });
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
        const requestInProgress = requestsInProgress.find((r) => r.correlationId === action.correlationId);
        return createDrawingVersionSuccess({
          activeVersionId: requestInProgress.originalDrawingId,
          inactiveVersionId: requestInProgress.revisedDrawingId,
        });
      })
    )
  );

  listenToVersionDrawingEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.versionDrawingsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onVersionDrawingSuccess$ = hub.on<{ correlationId }>('VersionDrawingSuccess').pipe(
          map((result) => {
            return orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({
              correlationId: result.correlationId,
            });
          })
        );

        const onVersionDrawingError$ = hub.on<{ correlationId }>('VersionDrawingError').pipe(
          map((result) => {
            return orchestrateCopyAnnotationsToNewDrawingRequestError({ correlationId: result.correlationId });
          })
        );

        const onVersionDrawingCancelled$ = hub.on<{ correlationId }>('VersionDrawingCancelled').pipe(
          map((result) => {
            return orchestrateCopyAnnotationsCancelSuccess({ correlationId: result.correlationId });
          })
        );

        return merge(
          onVersionDrawingSuccess$,
          onVersionDrawingError$,
          onVersionDrawingCancelled$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        );
      })
    )
  );
}
