import { Injectable } from '@angular/core';
import * as estimateAssembliesTakeoffActions from '../estimate-assemblies-takeoff.actions';
import { Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';

/**
 * Ngrx facade that exposes state that is relevant for the EstimateAssembliesGridComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class EstimateAssembliesGridFacade {
  refreshEstimateAssemblies$: Observable<void>;

  constructor(private actions$: Actions) {
    this.refreshEstimateAssemblies$ = this.actions$.pipe(
      ofType(estimateAssembliesTakeoffActions.refreshEstimateAssemblies)
    );
  }
}
