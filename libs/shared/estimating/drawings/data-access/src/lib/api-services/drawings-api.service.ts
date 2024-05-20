import { Injectable } from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { Observable, map, switchMap } from 'rxjs';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingsService } from '../services/drawings.service';
import { DrawingsFacade } from '../+state/drawings.facade';

/**
 * `DrawingsApiService`
 * Implements the DrawingsApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingsApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingsApiService implements DrawingsApi {
  readonly allActiveDrawings$: Observable<Drawing[]>;
  readonly drawingOverlays$: Observable<DrawingOverlay[]>;
  readonly selectedDrawing$: Observable<Drawing>;
  readonly selectedEstimateId$: Observable<string>;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private drawingsService: DrawingsService
  ) {
    this.allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
    this.drawingOverlays$ = this.drawingsFacade.drawingOverlays$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesApi.selectedEstimateId$;
  }

  checkDrawingNameExists(drawingName: string): Observable<boolean> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      switchMap((selectedEstimateId) => {
        return this.drawingsService.drawingNameExists(selectedEstimateId, drawingName);
      })
    );
  }

  getDrawingOverlays(estimateId: string) {
    this.drawingsService.getDrawingOverlays(estimateId);
  }  

  deleteDrawingOverlay(drawingOverlayId: string) {
    this.drawingsService.deleteDrawingOverlay(drawingOverlayId);
  }  

  updateDrawingOverlay(drawingOverlay: DrawingOverlay) {
    this.drawingsService.updateDrawingOverlay(drawingOverlay);
  }  
}
