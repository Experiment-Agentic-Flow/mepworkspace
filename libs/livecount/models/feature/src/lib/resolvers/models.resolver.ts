import { Injectable } from '@angular/core';
import { Resolve, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { switchMapTo, take, mapTo, filter, switchMap } from 'rxjs/operators';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { merge, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ModelsResolver implements Resolve<boolean> {
  constructor(private actions$: Actions, private modelsFacade: ModelsFacade, private stateService: StateService) {}
  resolve() {
    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      this.modelsFacade.loadEstimateModels(estimateId);
    });
    const success$ = this.actions$.pipe(
      ofType(ModelsActions.modelsLoaded),
      switchMapTo(this.modelsFacade.modelsLoaded$),
      filter((loaded) => loaded === true),
      mapTo(true)
    );
    const error$ = this.actions$.pipe(
      ofType(ModelsActions.modelsLoadError),
      switchMap((modelsLoadError) => throwError(modelsLoadError))
    );
    //return merge(success$, error$).pipe(take(1));
    return true;
  }
}
