import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, of, throwError } from 'rxjs';
import { filter, map, switchMap, switchMapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectEstimatesResolverService {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
    private stylesFacade: StylesFacade,
    private layersFacade: LayersFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.drawingsFacade.sortDrawings('name', 'asc');
    this.stylesFacade.clearJobStyles();
    this.stylesFacade.resetActiveStyle();
    this.layersFacade.resetActiveLayer();
    const projectId = route.paramMap.get('projectId');

    //TODO: check if need to take in account this.estimatesFacade.loaded$ and decide 
    //in case the estimates are not loaded what should we do: 
    //return to all estimates or try load here allEstimatesinfo in which case we need also projects 

    //this.estimatesFacade.loadByProjectId(projectId);       
    
    // const success$ = this.actions$.pipe(
    //   ofType(EstimateActions.loadEstimatesSuccess),
    //   switchMapTo(this.estimatesFacade.loaded$),
    //   filter((loaded) => loaded)
    // );

    // const error$ = this.actions$.pipe(
    //   ofType(EstimateActions.loadEstimatesFailure),
    //   switchMap((error) => throwError(error))
    // );

    //return merge(success$, error$).pipe(take(1));
  }
}
