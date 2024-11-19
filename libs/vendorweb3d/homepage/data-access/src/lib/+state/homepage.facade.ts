import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromHomePage from './homepage.reducer';
import { Actions } from '@ngrx/effects';
import * as HomePageActions from './homepage.actions';
import { homePageQuery } from './homepage.selectors';

@Injectable()
export class Vendorweb3dHomePageFacade {
  categoriesItems$ = this.store.select(homePageQuery.selectCategoriesItems);
  areCategoriesLoading$ = this.store.select(homePageQuery.selectCategoriesLoading);
  categoriesLoadingError$ = this.store.select(homePageQuery.selectCategoriesError);

  constructor(
    protected store: Store<fromHomePage.HomePagePartialState>,
    protected actions$: Actions
  ) {}

  loadCategoriesData(pageNum: number = null, pageSize: number = null, apiVer: string = null): void {
    this.store.dispatch(HomePageActions.loadCategories({ pageNum, pageSize, apiVer }));
  }
}
