import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private projectsFacade: SharedProjectsDesktopUiProjectsFacade) {}

  resolve() {
    // resolve() is called twice, causing the projects to be loaded twice (which doubles the most expensive API call)
    // TODO - to be handled in MEPCSF-130
    this.projectsFacade.loadCustomerProjects();

    const success$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
