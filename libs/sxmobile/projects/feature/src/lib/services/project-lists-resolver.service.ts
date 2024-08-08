import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { ProjectsService } from './projects.service';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { mapTo, take } from 'rxjs/operators';
import { merge } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectListsResolverService {
  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService
  ) {}

  resolve() {
    this.projectsService.loadAllPresetLists();

    const success$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadPresetListsSuccess), mapTo(true));

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadPresetListsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
