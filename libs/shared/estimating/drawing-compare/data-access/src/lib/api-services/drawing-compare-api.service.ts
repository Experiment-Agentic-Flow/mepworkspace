import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

/**
 * `DrawingCompareApiService`
 * Implements the DrawingCompareApi interface that provides access to Drawing Compare related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingCompareApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingCompareApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class DrawingCompareApiService implements DrawingCompareApi {
  featureRealignDrawings$: Observable<boolean>;

  constructor(private licenceFacade: LicenseFacade) {
    this.featureRealignDrawings$ = this.licenceFacade.featureRealignDrawings$;
  }
}
