import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

export abstract class SharedGraphicalTakeoffFeatureApi {
  abstract exportOverlays(drawingOverlays: DrawingOverlay[]): Promise<void>;
}
