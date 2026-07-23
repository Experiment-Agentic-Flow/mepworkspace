import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { ProjectsService } from './projects.service';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { merge } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectListsResolverService {
  constructor(
    private readonly actions$: Actions,
    private readonly projectsService: ProjectsService
  ) {}

  resolve() {
    this.projectsService.loadAllPresetLists();

    this.projectsService.loadAllPurchaseLists();

    const loadPresetSuccess$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadPresetListsSuccess),
      map(() => true)
    );

    const loadPurchaseSuccess$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadPurchaseListsSuccess),
      map(() => true)
    );

    const successLoadActions$ = merge(loadPresetSuccess$, loadPurchaseSuccess$);

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadPresetListsFailure, SxmobileProjectsActions.loadPurchaseListsFailure),
      map(() => false)
    );

    return merge(successLoadActions$, error$).pipe(take(1));
  }
}
