import { Injectable } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Drawing, DrawingOverlay, RenameDrawingContext, StatusType, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable, switchMap } from 'rxjs';
import { DrawingsFacade } from '../+state/drawings.facade';
import { DrawingsService } from '../services/drawings.service';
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
  
  orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix) {
    this.versionDrawingsFacade.orchestrateCopyAnnotations(originalDrawingId, revisedDrawingId, matrix);
  }
}