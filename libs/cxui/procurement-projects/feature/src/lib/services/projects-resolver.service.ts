import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { StateService } from './../application-services/state.service';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private projectsFacade: CxuiProjectsFacade, private stateService: StateService) { }

  resolve() {
    this.stateService.license$.subscribe((license) => {
      this.projectsFacade.setCustomersConnectLicenseId(license?.accountId, license?.sku);
      this.projectsFacade.loadCustomerProjects(license?.accountId);
     this.stateService.loadMyDistributors();
    });

    const success$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
