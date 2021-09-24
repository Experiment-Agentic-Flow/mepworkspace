import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { of, Observable, throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { filter, map, switchMap, switchMapTo, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade , loadUserProjectsSuccess, loadUserProjectsFailure} from '@hcworkspace/hcui/projects/data-access';

@Injectable({
  providedIn: 'root'
})
export class ProjectsResolverService implements Resolve<boolean> {
  
  isNewEstimatesFeatureEnabled: boolean;

  constructor(
    private actions$: Actions, 
    private projectsFacade: ProjectsFacade, 
    private stateService: StateService) { }

  resolve() {

    this.stateService.accountId$.subscribe((accountId) => {
      this.projectsFacade.setCustomersConnectLicenseId(accountId);
      this.projectsFacade.loadCustomerProjects(accountId);
    });

    const success$ = this.actions$.pipe(
      ofType(loadUserProjectsSuccess),
      map(_ => true)
    );

    const error$ = this.actions$.pipe(ofType(loadUserProjectsFailure), switchMap((error) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
