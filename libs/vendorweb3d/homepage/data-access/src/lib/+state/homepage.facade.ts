import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromHomePage from './homepage.reducer';
import { Actions } from '@ngrx/effects';
import * as HomePageActions from './homepage.actions';

@Injectable()
export class Vendorweb3dHomePageFacade {
  constructor(
    protected store: Store<fromHomePage.HomePagePartialState>,
    protected actions$: Actions
  ) {}

  loadCategoriesData(pageNum: number = null, pageSize: number = null, apiVer: string = null): void {
    this.store.dispatch(HomePageActions.loadCategories({ pageNum, pageSize, apiVer }));
  }
}
