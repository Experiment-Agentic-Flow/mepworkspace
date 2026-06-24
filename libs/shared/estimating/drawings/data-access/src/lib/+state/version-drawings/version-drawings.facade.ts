import { Inject, Injectable, Version } from '@angular/core';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Store } from '@ngrx/store';
import * as VersionDrawingsQuery from './version-drawings.selectors';
import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import {
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
  orchestrateCopyAnnotationsCancelRequested,
  restoreDrawingVersion,
  restoreDrawingVersionSuccess,
  restoreDrawingVersionErrored,
} from './version-drawings.actions';
import { stopSignalRHub } from 'ngrx-signalr-core';
import { createSignalRHub } from 'ngrx-signalr-core';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsFacade {
  constructor(
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub,
    private store: Store<any>,
    private actions$: Actions
  ) {}

  requestsInProgress$ = this.store.select(VersionDrawingsQuery.getRequestsInProgress);
  newRequests$ = this.store.select(VersionDrawingsQuery.getNewRequests);

  restoreDrawingVersionSuccess$ = this.actions$.pipe(ofType(restoreDrawingVersionSuccess));
  restoreDrawingVersionErrored$ = this.actions$.pipe(ofType(restoreDrawingVersionErrored));

  orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]) {
    this.store.dispatch(orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests }));
  }

  orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds: string[], estimateId: string) {
    this.store.dispatch(orchestrateCopyAnnotationsCancelRequested({ correlationIds, estimateId }));
  }

  orchestrateCopyAnnotationsToNewDrawingsCompleted() {
    this.store.dispatch(orchestrateCopyAnnotationsToNewDrawingsCompleted());
  }

  restoreDrawingVersion(drawingTobeRestoredId: string, currentDrawingId: string) {
    this.store.dispatch(restoreDrawingVersion({ drawingTobeRestoredId, currentDrawingId }));
  }

  createVersionDrawingHub(estimateId: string) {
    const hub = {
      url: `${this.versionDrawingsSagaHub.url}?estimateId=${estimateId}`,
      hubName: this.versionDrawingsSagaHub.hubName,
      automaticReconnect: true,
    };

    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectVersionDrawingHub(estimateId: string) {
    const hub = {
      url: `${this.versionDrawingsSagaHub.url}?estimateId=${estimateId}`,
      hubName: this.versionDrawingsSagaHub.hubName,
    };

    this.store.dispatch(stopSignalRHub(hub));
  }
}
