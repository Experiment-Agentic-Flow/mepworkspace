import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, of, throwError } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService implements Resolve<boolean> {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
    private stylesFacade: StylesFacade,
    private router: Router,
    private layersFacade: LayersFacade,
    private drawingsFacade: DrawingsFacade,
    private state: StateService
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.drawingsFacade.sortDrawings('name', 'asc');
    this.stylesFacade.resetActiveStyle();
    this.layersFacade.resetActiveLayer();
    const success$ = this.estimatesFacade.nextEstimate$.pipe(
      take(1),
      switchMap((nextEstimate) => {
        if (nextEstimate) {
          // this code will be removed after LiveCount Beta testing
          return this.state.featureFlagData$.pipe(
            take(1),
            map((data) => {
              return data.LC_BetaTesting;
            }),
            switchMap((betaTestingFF) => {
              if (betaTestingFF && !nextEstimate.name.toLowerCase().startsWith('LiveCount Beta'.toLowerCase())) {
                alert(
                  'During the beta testing for the new LiveCount, only jobs whose name starts with "LiveCount Beta" can be opened. Please copy or rename the job if you want to open this job with the new LiveCount.'
                );

                // this is necessary to rename an open job from Desktop application.
                this.estimatesFacade.loadEstimatesSuccess([nextEstimate]);
                this.estimatesFacade.setNextEstimate(null);
                this.estimatesFacade.selectEstimate(null);
                this.router.navigate(['nothing'], { replaceUrl: true });

                return of(true);
              }

              this.estimatesFacade.selectNextEstimate();
              return this.estimatesFacade.selectedEstimate$.pipe(
                filter((estimate) => estimate?.id === nextEstimate.id),
                tap(() => {
                  this.router.navigate(['drawings']);
                }),
                mapTo(true)
              );
            })
          );
        } else {
          this.estimatesFacade.loadAll();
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
