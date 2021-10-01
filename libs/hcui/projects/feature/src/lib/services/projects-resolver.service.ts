import { Resolve } from '@angular/router';
import { throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { map, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { StateService } from '../application-services/state.service';
import { ProjectsFacade , loadProjectsSuccess, loadProjectsFailure} from '@hcworkspace/hcui/projects/data-access';

@Injectable({
  providedIn: 'root'
})
export class ProjectsResolverService implements Resolve<boolean> {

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
      map(_ => true)
    );

    const error$ = this.actions$.pipe(ofType(loadProjectsFailure), switchMap((error) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
