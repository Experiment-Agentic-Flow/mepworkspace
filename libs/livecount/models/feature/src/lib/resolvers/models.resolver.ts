import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { take, mapTo, filter, switchMapTo,  } from 'rxjs/operators';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { combineLatest, merge, of, throwError, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ModelsResolver {
  constructor(
    private actions$: Actions,
    private modelsFacade: ModelsFacade,
    private stateService: StateService,
    private router: Router
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    combineLatest([this.modelsFacade.modelsLoaded$, this.stateService.selectedEstimate$])
    .pipe(take(1)).subscribe(([loaded, estimate]) => {
      if (!loaded) {        
        this.modelsFacade.loadModels(estimate.id);
      }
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
