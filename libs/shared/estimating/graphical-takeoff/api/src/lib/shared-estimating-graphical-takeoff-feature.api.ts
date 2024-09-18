import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';


/**
 * This is a work around to avoid circular dependency with ExportService service. See: https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/pull-requests/13584/overview?commentId=1802759
 */
export abstract class SharedEstimatingGraphicalTakeoffFeatureApi {
  abstract exportOverlays(drawingOverlays: DrawingOverlay[]): Promise<void>;
}
