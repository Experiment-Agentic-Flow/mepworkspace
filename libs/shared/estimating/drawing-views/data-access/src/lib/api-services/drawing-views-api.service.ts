import { Injectable } from '@angular/core';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { Observable } from 'rxjs';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { ViewsFacade } from '../+state/views.facade';

/**
 * `DrawingViewsApiService`
 * Implements the DrawingViewsApi interface that provides access to drawing views related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingViewsApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingViewsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingViewsApiService implements DrawingViewsApi {
  readonly allViews$: Observable<View[]>;
  readonly loaded$: Observable<boolean>;

  constructor(private viewsFacade: ViewsFacade) {
    this.allViews$ = this.viewsFacade.allViews$;
    this.loaded$ = this.viewsFacade.loaded$;
  }

  loadViewsForEstimate(estimateId: string) {
    this.viewsFacade.loadViewsForEstimate(estimateId);
  }
}
