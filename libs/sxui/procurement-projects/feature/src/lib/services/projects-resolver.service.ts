import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService implements Resolve<boolean> {
  constructor(
    private actions$: Actions,
    private projectsFacade: SxuiProjectsFacade,
    private stateService: StateService
  ) {}

  resolve() {
    this.stateService.license$.pipe(take(1)).subscribe((license) => {
      this.projectsFacade.setCustomersConnectLicenseId(license.accountId, license.productSku);
      this.projectsFacade.loadCustomerProjects();
      this.stateService.loadMyDistributors();
    });

    const success$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
