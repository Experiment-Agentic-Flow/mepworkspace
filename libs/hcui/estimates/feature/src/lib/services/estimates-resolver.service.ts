import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { filter, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService  {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
    private stylesFacade: StylesFacade,
    private router: Router,
    private layersFacade: LayersFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.drawingsFacade.sortDrawings('name', 'asc');
    this.stylesFacade.clearJobStyles();
    this.stylesFacade.resetActiveStyle();
    this.layersFacade.resetActiveLayer();
    const success$ = this.estimatesFacade.nextEstimate$.pipe(
      take(1),
      switchMap((nextEstimate) => {
        if (nextEstimate) {
          this.estimatesFacade.selectNextEstimate();
          return this.estimatesFacade.selectedEstimate$.pipe(
            filter((estimate) => estimate?.id === nextEstimate.id),
            tap(() => {
              this.router.navigate(['drawings']);
            }),
            mapTo(true)
          );
        } else {

          const projectId = route.paramMap.get('projectId');

          this.estimatesFacade.loadByProjectId(projectId);
          return this.actions$.pipe(
            ofType(EstimateActions.loadEstimatesSuccess),
            switchMapTo(this.estimatesFacade.loaded$),
            filter((loaded) => loaded === true)
          );
        }
      })
    );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
