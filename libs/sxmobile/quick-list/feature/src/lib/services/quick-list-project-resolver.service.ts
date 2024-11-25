import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { mapTo, take } from 'rxjs/operators';
import { merge, Observable } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';

@Injectable({
  providedIn: 'root',
})
export class QuickListProjectResolverService {
  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService
  ) {}

  resolve(route: ActivatedRouteSnapshot): Observable<boolean> {
    const id = route.paramMap.get('projectId')?.trim();

    if (id) {
      this.projectsService.getProjectById(id);
    }

    const success$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectByIdSuccess), mapTo(true));

    const error$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectByIdFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
