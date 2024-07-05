import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

export abstract class SharedEstimatingGraphicalTakeoffFeatureApi {

  abstract exportOverlays(drawingOverlays: DrawingOverlay[]): Promise<void>;

  

}
