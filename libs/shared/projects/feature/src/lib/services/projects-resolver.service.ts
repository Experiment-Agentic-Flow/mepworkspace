import { Resolve } from '@angular/router';
import { merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { mapTo, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private projectsFacade: ProjectsFacade, private stateService: StateService) {}

  resolve() {
    this.stateService.license$.subscribe((license) => {
      this.projectsFacade.setCustomersConnectLicenseId(license?.accountId, license?.productSku);
      this.projectsFacade.loadCustomerProjects(license?.accountId);
    });

    const success$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
