import { Inject, Injectable, Version } from "@angular/core";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { Store } from "@ngrx/store";
import * as VersionDrawingsQuery from './version-drawings.selectors';
import * as VersionDrawingsSignalRQuery from '../version-drawings-signalr/version-drawings-signalr.selectors';
import { TransformMatrix, VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { orchestrateCopyAnnotationsToNewDrawing, orchestrateCopyAnnotationsToNewDrawingsCompleted, orchestrateCopyAnnotationsCancelRequested } from "./version-drawings.actions";
import { versionDrawingsCreateSignalRHub, versionDrawingsStopSignalRHub } from "../version-drawings-signalr/version-drawings-signalr.actions";
import { findHub } from "ngrx-signalr-core";

export const ngrxSignalrFacade = {
  versionDrawingsCreateSignalRHub,
  versionDrawingsStopSignalRHub,
  findHub
};

@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsFacade {
  constructor(
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingSagaHub,
    private store: Store<any>
  ) {}

  requestsInProgress$ = this.store.select(VersionDrawingsQuery.getRequestsInProgress);
  newRequests$ = this.store.select(VersionDrawingsQuery.getNewRequests);
  versionDrawingHubStatuses$ = this.store.select(VersionDrawingsSignalRQuery.getHubStatuses);

  orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]) {
    this.store.dispatch(orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests }));
  }

  orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds: string[], estimateId: string) {
    this.store.dispatch(orchestrateCopyAnnotationsCancelRequested({ correlationIds, estimateId }));
  }

  orchestrateCopyAnnotationsToNewDrawingsCompleted() {
    this.store.dispatch(orchestrateCopyAnnotationsToNewDrawingsCompleted());
  }
}
