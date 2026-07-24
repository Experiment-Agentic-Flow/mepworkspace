import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { map, take } from 'rxjs/operators';
import { merge, Observable } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';

@Injectable({
  providedIn: 'root',
})
export class QuickListProjectResolverService {
  constructor(
    private readonly actions$: Actions,
    private readonly projectsService: ProjectsService
  ) {}

  resolve(route: ActivatedRouteSnapshot): Observable<boolean> {
    const id = route.paramMap.get('projectId')?.trim();

    if (id) {
      this.projectsService.getProjectById(id);
    }

    const success$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadProjectByIdSuccess),
      map(() => true)
    );

    const error$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadProjectByIdFailure),
      map(() => false)
    );

    return merge(success$, error$).pipe(take(1));
  }
}
