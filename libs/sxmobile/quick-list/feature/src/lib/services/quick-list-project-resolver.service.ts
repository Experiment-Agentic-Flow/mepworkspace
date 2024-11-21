import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { SxmobileProjectsActions, SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { mapTo, take } from 'rxjs/operators';
import { merge, Observable } from 'rxjs';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';

@Injectable({
  providedIn: 'root',
})
export class QuickListProjectResolverService {
  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService,
    private projectFacade: SxmobileProjectsFacade
  ) {}

  resolve(): Observable<boolean> {
    this.projectFacade.selectedProject$.subscribe((selectedProject) => {
      if (selectedProject) {
        this.projectsService.getProjectById(selectedProject.id);
      }
    });

    const success$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectByIdSuccess), mapTo(true));

    const error$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectByIdFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
