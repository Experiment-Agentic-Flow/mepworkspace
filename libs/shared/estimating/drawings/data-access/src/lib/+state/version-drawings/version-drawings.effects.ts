import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  HubAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, concatMap, filter, map, merge, of, switchMap, withLatestFrom } from "rxjs";
import { 
  orchestrateCopyAnnotationsToNewDrawing, 
  orchestrateCopyAnnotationsToNewDrawingError, 
  orchestrateCopyAnnotationsToNewDrawingStarted, 
  orchestrateCopyAnnotationsToNewDrawingSuccess 
} from '../version-drawings/version-drawings.actions';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { EstimatesApi } from "@hcworkspace/shared/estimating/estimates/api";
import { VersionDrawingsService } from "../../services/version-drawings.service";
import { Guid } from "guid-typescript";

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class VersionDrawingsEffects {
  constructor(
    private toastService: MepToastService,
    private actionsHub$: Actions<HubAction>,
    private actions$: Actions,
    private estimatesApi: EstimatesApi,
    private versionDrawingsService: VersionDrawingsService,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub
) { }


  orchestrateCopyAnnotationsToNewDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateCopyAnnotationsToNewDrawing),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      filter(([action, estimateId]) => !!action.originalDrawingId),
      switchMap(([action, estimateId]) => {
        const versionDrawingRequest = {
          correlationId: Guid.create().toString(),
          originalDrawingId: action.originalDrawingId,
          revisedDrawingId: action.revisedDrawingId,
          matrix: action.matrix,
          estimateId: estimateId,
        };
        return this.versionDrawingsService.orchestrateCopyAnnotationsToNewDrawing(versionDrawingRequest)
          .pipe(
            map(() => {
              return orchestrateCopyAnnotationsToNewDrawingStarted({versionDrawingRequest});
            }),
            catchError(() => {
              return of(orchestrateCopyAnnotationsToNewDrawingError());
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
              this.toastService.success('Version Drawing Completed');
              return orchestrateCopyAnnotationsToNewDrawingSuccess({correlationId: result.correlationId});
            })
          );
        
        const onVersionDrawingError$ = hub
          .on<{ }>(
            'SaveOverlayError'
          )
          .pipe(
            map(() => {
              this.toastService.error('Save Overlay Error');
              return orchestrateCopyAnnotationsToNewDrawingError();
            })
          );


        return merge(
          onVersionDrawingSuccess$,
          onVersionDrawingError$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

};