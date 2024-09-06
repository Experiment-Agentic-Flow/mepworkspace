import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

/**
 * `VersionDrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class VersionDrawingsApi {

  abstract orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix): void;
 
}
