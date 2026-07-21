import { Injectable } from '@angular/core';

import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { ProjectsService } from './projects.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService {
  constructor(
    private readonly actions$: Actions,
    private readonly projectsService: ProjectsService
  ) {}

  resolve() {
    this.projectsService.loadAllProjects();

    const success$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadProjectsSuccess),
      map(() => true)
    );

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadProjectsFailure),
      map(() => false)
    );

    return merge(success$, error$).pipe(take(1));
  }
}
