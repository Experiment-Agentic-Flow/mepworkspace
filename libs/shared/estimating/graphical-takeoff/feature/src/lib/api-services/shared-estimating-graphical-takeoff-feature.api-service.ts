import { Injectable } from '@angular/core';
import { SharedEstimatingGraphicalTakeoffFeatureApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

/**
 * Implements the `SharedEstimatingGraphicalTakeoffFeatureApi` interface that provides access to shared graphical takeoff related state
 * and operations.
 *
 * IMPORTANT: This class is responsible for satisfying the `SharedEstimatingGraphicalTakeoffFeatureApi`. It is not intended to be used
 * directly. Consumers should instead inject the `SharedEstimatingGraphicalTakeoffFeatureApi` abstract class.
 */
@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffFeatureApiService implements SharedEstimatingGraphicalTakeoffFeatureApi {

  constructor(
    private exportService: ExportService
  ) {}

  exportOverlays(drawingOverlays: DrawingOverlay[]): Promise<void> {
    return this.exportService.exportOverlays(drawingOverlays);
  }
}
