import { Injectable } from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable, switchMap } from 'rxjs';
import { DrawingsFacade } from '../+state/drawings.facade';
import { DrawingsService } from '../services/drawings.service';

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
  readonly allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
  readonly selectedDrawing$ = this.drawingsFacade.selectedDrawing$;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private drawingsService: DrawingsService
  ) {}

  checkDrawingNameExists(drawingName: string): Observable<boolean> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      switchMap((selectedEstimateId) => {
        return this.drawingsService.drawingNameExists(selectedEstimateId, drawingName);
      })
    );
  }
}
