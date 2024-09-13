import { TransformMatrix, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';

/**
 * `VersionDrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class VersionDrawingsApi {

  abstract orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]): void;

   /**
   * Create a hub connection for versioning a drawing
   */
   abstract createVersionDrawingHubConnection(estimateId: string);  

   /**
    * Disconnect from the version drawing hub
    */
   abstract disconnectVersionDrawingHub(estimateId: string);
 
}
