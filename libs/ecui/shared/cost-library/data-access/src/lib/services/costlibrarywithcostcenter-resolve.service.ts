import { Injectable } from '@angular/core';

import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';
import { CostLibrariesFacade } from '../+state/costlibraries/costlibraries.facade';
import { CostLibrariesActionTypes } from '../+state/costlibraries/costlibraries.actions';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryWithCostCenterResolverService {
  constructor(
    private costLibrariesFacade: CostLibrariesFacade,
    private actions$: Actions
  ) {}

  resolve() {
    this.costLibrariesFacade.costLibrariesWithCostCenters();

    const success$ = this.actions$.pipe(
      ofType(CostLibrariesActionTypes.CostLibrariesLoaded),
      switchMapTo(this.costLibrariesFacade.loaded$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(CostLibrariesActionTypes.CostLibrariesLoadError),
      switchMap((error) => throwError(error))
    );
    return merge(success$, error$).pipe(take(1));
  }
}
