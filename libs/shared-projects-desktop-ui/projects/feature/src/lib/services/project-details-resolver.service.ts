import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, switchMapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectDetailsResolverService implements Resolve<boolean> {
  constructor(private projectsFacade: SharedProjectsDesktopUiProjectsFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.projectsFacade.getProject(route.params.projectId);

    const success$ = this.actions$.pipe(ofType(ProjectsActions.getProjectSuccess), mapTo(true));

    const error$ = this.actions$.pipe(ofType(ProjectsActions.getProjectFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
