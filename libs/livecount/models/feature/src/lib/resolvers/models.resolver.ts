import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { take, mapTo, filter, switchMapTo } from 'rxjs/operators';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { merge, of, throwError, switchMap } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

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
    let includeFileDownloadURL = route.data.includeFileDownloadURL;
    this.modelsFacade.loadModels(estimate.id, includeFileDownloadURL);

    const { extras: { state: { waitForResolver } = { waitForResolver: false } } = {} } =
      this.router.getCurrentNavigation();
    if (!waitForResolver) return of(true);

    const success$ = this.actions$.pipe(
      ofType(ModelsActions.modelsLoaded),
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
