import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, take, switchMap, of, throwError, merge } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsTagsResolver {
  constructor(private wbsFacade: WbsFacade, private actions$: Actions) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot) {
    combineLatest([this.wbsFacade.selectedCategory$])
      .pipe(take(1))
      .subscribe(([categoryInfo]) => {
        this.wbsFacade.loadTagsForCategory({
          forestId: categoryInfo.forestId,
          treeId: categoryInfo.id,
          deletedTags: false,
        });
      });

    const success$ = this.actions$.pipe(
      ofType(WbsActions.loadTagsForCategorySuccess),
      switchMap(() => of(true))
    );

    const error$ = this.actions$.pipe(
      ofType(WbsActions.loadTagsForCategoryError),
      switchMap((error) => throwError(() => error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
