import { Injectable } from '@angular/core';
import { VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { TransformMatrix, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsFacade } from '../+state/version-drawings/version-drawings.facade';

/**
 * `VersionDrawingsApiService`
 * Implements the VersionDrawingsApi interface that provides access to version drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the VersionDrawingsApi. It is not intended to be used directly.
 * Consumers should instead inject the VersionDrawingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsApiService implements VersionDrawingsApi {

  constructor(
    private versionDrawingsFacade: VersionDrawingsFacade
  ) {}

  requestsInProgress$ = this.versionDrawingsFacade.requestsInProgress$;

  orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]) {
    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);
  }

  createVersionDrawingHubConnection(estimateId: string) {
    this.versionDrawingsFacade.createVersionDrawingHubConnection(estimateId);
  }

  disconnectVersionDrawingHub(estimateId: string) {
    this.versionDrawingsFacade.disconnectVersionDrawingHub(estimateId);
  }

  orchestrateCopyAnnotationsToNewDrawingsCompleted() {
    this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted();
  }

  orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds: string[], estimateId: string) {
    this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds, estimateId);
  }
}
