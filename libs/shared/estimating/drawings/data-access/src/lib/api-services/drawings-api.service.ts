import { Injectable } from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { Observable, map, switchMap, withLatestFrom } from 'rxjs';
import { drawingsQuery } from '../+state/drawings.selectors';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingsService } from '../services/drawings.service';

/**
 * `DrawingsApiService`
 * Implements the DrawingsApi interface that provides access to estimates related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingsApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingsApiService implements DrawingsApi {
  readonly allDrawings$: Observable<Drawing[]>;

  constructor(private store: Store, private estimatesApi: EstimatesApi, private drawingsService: DrawingsService) {
    this.allDrawings$ = this.store.select(drawingsQuery.getAllDrawings).pipe(
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      map(([drawings, selectedEstimateId]) => {
        console.log("selectedEstmateId", selectedEstimateId);
        console.log("drawings", drawings);
        return drawings.filter((drawing) => drawing.estimateId === selectedEstimateId);
      })
    );
  }

  checkDrawingNameExists(drawingName: string): Observable<boolean> {
    return this.estimatesApi.selectedEstimateId$.pipe(switchMap((selectedEstimateId) => {
        return this.drawingsService.drawingNameExists(selectedEstimateId, drawingName);
    }));
  }
}
