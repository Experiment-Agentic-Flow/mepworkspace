import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);
  selectSchedule$ = this.store.select(searchQuery.getSelectSchedule);
  searchBreadcrumbs$ = this.store.select(searchQuery.getSearchBreadcrumbs);
  allProducts$ = this.store.select(searchQuery.getAllProducts);
  gridColumnCount$ = this.store.select(searchQuery.getGridColumnCount);

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  loadTreeData(): void {
    this.store.dispatch(SearchActions.loadTreeData());
  }

  loadMaterialSchedule(id: string): void {
    this.store.dispatch(SearchActions.loadMaterialSchedule({ id }));
  }

  toggleTreeView(toggleTreeView: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeView({ toggleTreeView }));
  }

  resetToggleTreeView() {
    this.store.dispatch(SearchActions.resetToggleTreeView());
  }

  selectSchedule(path: string, id: string): void {
    this.store.dispatch(SearchActions.selectSchedule({ selectedSchedule: { path, id } }));
  }

  setSearchBreadcrumbs(searchBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs }));
  }

  addNewBreadcrumb(searchBreadcrumb: Breadcrumb) {
    this.store.dispatch(SearchActions.addNewBreadcrumb({ searchBreadcrumb }));
  }

  searchBreadcrumbsChanged(index: number) {
    this.store.dispatch(SearchActions.searchBreadcrumbsChanged({ index }));
  }

  loadProducts(searchWords: string, startIndex: number, recordCount: number) {
    this.store.dispatch(SearchActions.loadProducts({ searchWords, startIndex, recordCount }));
  }

  clearSearchResults() {
    this.store.dispatch(SearchActions.clearSearchResults());
  }

  setGridColumnCount(count: number): void {
    this.store.dispatch(SearchActions.setGridColumnCount({ count }));
  }
}
