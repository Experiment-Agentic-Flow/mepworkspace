import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Actions, ofType } from '@ngrx/effects';
import { merge, of, switchMap, throwError } from 'rxjs';
import { filter, mapTo, switchMapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ModelsResolver {
  constructor(
    private estimatesApi: EstimatesApi,
    private actions$: Actions,
    private modelsFacade: ModelsFacade,
    private router: Router
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const estimate = this.estimatesApi.selectedEstimate();
    const includeFileDownloadURL = route.data.includeFileDownloadURL;
    const checkNewVersionAvailability = route.data.checkNewVersionAvailability;
    this.modelsFacade.loadModels(estimate.id, includeFileDownloadURL, checkNewVersionAvailability);

    const success$ = this.actions$.pipe(
      ofType(checkNewVersionAvailability ? ModelsActions.checkVersionAvailability : ModelsActions.modelsLoaded),
      switchMapTo(this.modelsFacade.modelsLoaded$),
      filter((loaded) => loaded === true),
      mapTo(true)
    );
    const error$ = this.actions$.pipe(
      ofType(ModelsActions.modelsLoadError),
      switchMap((error) => throwError(error)),
      mapTo(true)
    );
    return merge(success$, error$).pipe(take(1));
  }
}
