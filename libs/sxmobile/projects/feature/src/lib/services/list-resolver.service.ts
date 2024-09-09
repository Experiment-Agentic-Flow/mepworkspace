import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { ProjectsService } from './projects.service';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ListResolverService {
  constructor(
    private actions$: Actions,
    private projectsService: ProjectsService
  ) {}

  resolve() {
    this.projectsService.loadAllListProducts();

    const loadPresetSuccess$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadListProductsSuccess), mapTo(true));

    const loadPurchaseSuccess$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadPurchaseListsSuccess),
      mapTo(true)
    );

    const successLoadActions$ = merge(loadPresetSuccess$, loadPurchaseSuccess$);

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(
      ofType(SxmobileProjectsActions.loadListProductsFailure, SxmobileProjectsActions.loadPurchaseListsFailure),
      mapTo(false)
    );

    return merge(successLoadActions$, error$).pipe(take(1));
  }
}
