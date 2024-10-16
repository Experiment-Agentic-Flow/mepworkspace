import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dHomePageFacade } from './homepage.facade';
import { HomePageService } from '@hcworkspace/vendorweb3d/homepage/data-access';
import * as HomePageActions from './homepage.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class Vendorweb3dHomePageEffects {
  constructor(
    protected actions$: Actions,
    protected homePageFacade: Vendorweb3dHomePageFacade,
    protected homePageService: HomePageService
  ) {}

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HomePageActions.loadCategories),
      switchMap(({ pageNum, pageSize, apiVer }) =>
        this.homePageService.getCategories(pageNum, pageSize, apiVer).pipe(
          map((categoriesData) => HomePageActions.loadCategoriesSuccess({ categoriesData })),
          catchError((error) => of(HomePageActions.loadCategoriesFailure({ errorMessage: error })))
        )
      )
    )
  );
}
