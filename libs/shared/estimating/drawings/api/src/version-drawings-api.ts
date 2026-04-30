import { TransformMatrix, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

/**
 * `VersionDrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class VersionDrawingsApi {
  requestsInProgress$: Observable<VersionDrawingRequest[]>;

  abstract orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]): void;

  abstract orchestrateCopyAnnotationsToNewDrawingsCompleted(): void;

  abstract orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds: string[], estimateId: string): void;

  abstract createVersionDrawingHub(estimateId: string): void;

  abstract disconnectVersionDrawingHub(estimateId: string): void;
}
