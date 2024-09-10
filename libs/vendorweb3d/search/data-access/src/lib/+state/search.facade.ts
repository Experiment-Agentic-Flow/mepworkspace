import { Injectable } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';

@Injectable()
export class Vendorweb3dSearchFacade {
  searchBreadcrumbs$ = this.store.select(searchQuery.getSearchBreadcrumbs);

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  setSearchBreadcrumbs(searchBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs }));
  }

  addNewBreadcrumb(searchBreadcrumb: Breadcrumb) {
    this.store.dispatch(SearchActions.addNewBreadcrumb({ searchBreadcrumb }));
  }

  searchBreadcrumbsChanged(index: number) {
    this.store.dispatch(SearchActions.searchBreadcrumbsChanged({ index }));
  }
}
