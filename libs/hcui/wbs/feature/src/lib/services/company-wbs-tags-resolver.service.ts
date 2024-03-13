import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, of, switchMap, take, throwError } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsTagsResolverService {
  constructor(private wbsFacade: WbsFacade, private actions$: Actions) { }

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot) {

    combineLatest([this.wbsFacade.selectedCategory$, this.wbsFacade.customerForestId$])
      .pipe(take(1))
      .subscribe(([categoryInfo, customerForest]) => {
        this.wbsFacade.loadTagsForCategory({
          forestId: customerForest,
          treeId: categoryInfo.id, // "09714595-f3c2-463d-b0c5-5748477ad857",
          deletedTags: false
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
