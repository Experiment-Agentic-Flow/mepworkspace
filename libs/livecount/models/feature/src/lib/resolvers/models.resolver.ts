import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { switchMapTo, take, mapTo, filter, switchMap } from 'rxjs/operators';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { merge, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ModelsResolver implements Resolve<boolean> {
  constructor(
    private actions$: Actions,
    private modelsFacade: ModelsFacade,
    private stateService: StateService,
    private router: Router
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      this.modelsFacade.loadEstimateModels(estimateId);
    });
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
