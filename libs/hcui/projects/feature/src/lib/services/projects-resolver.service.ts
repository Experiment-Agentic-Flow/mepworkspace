import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { of, Observable, throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { filter, map, mapTo, switchMap, switchMapTo, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ProjectsFacade , loadProjectsSuccess, loadProjectsFailure} from '@hcworkspace/hcui/projects/data-access';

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
      ofType(loadProjectsSuccess),
      mapTo(true)
    );

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(loadProjectsFailure),  mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
