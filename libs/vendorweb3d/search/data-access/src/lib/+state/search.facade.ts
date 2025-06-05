import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';
import { FilterParam, FiltersState } from '@hcworkspace/vendorweb3d/search/model';
import { Product } from '@hcworkspace/vendorweb3d/shared/model';
import { take } from 'rxjs';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  getIsBasicTreeViewStucture$ = this.store.select(searchQuery.getIsBasicTreeViewStucture);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);
  selectSchedule$ = this.store.select(searchQuery.getSelectSchedule);
  allProducts$ = this.store.select(searchQuery.getAllProducts);
  filtersState$ = this.store.select(searchQuery.getFiltersState);
  filtersData$ = this.store.select(searchQuery.getFiltersData);
  selectProductsWithFiles$ = this.store.select(searchQuery.getSelectProductsWithFiles);

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  loadTreeData(): void {
    this.getIsBasicTreeViewStucture$.pipe(take(1)).subscribe(isBasicActive => {
      this.store.dispatch(SearchActions.loadTreeData({ isBasicActive }));
    });
  }


  toggleTreeView(toggleTreeView: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeView({ toggleTreeView }));
  }

  toggleTreeViewStuctureButton(isBasicTreeStucture: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeViewStuctureButton({ isBasicTreeStucture }));
  }

  resetToggleTreeView() {
    this.store.dispatch(SearchActions.resetToggleTreeView());
  }

  selectSchedule(path: string, schedulePath: string): void {
    this.store.dispatch(SearchActions.selectSchedule({ selectedSchedule: { path, schedulePath } }));
  }

  clearSelectedSchedule(): void {
    this.store.dispatch(SearchActions.clearSelectedSchedule());
  }

  loadProducts(mode: string, searchWords: string, pageSize: number, pageNumber: number, filters?: FilterParam[]) {
    this.store.dispatch(SearchActions.loadProducts({ mode, searchWords, pageSize, pageNumber, filters }));
  }

  clearSearchResults(): void {
    this.store.dispatch(SearchActions.clearSearchResults());
  }

  setFiltersState(filtersState: FiltersState): void {
    this.store.dispatch(SearchActions.setFiltersState({ filtersState }));
  }

  selectProductsWithFiles(productFiles: Product[]): void {
    this.store.dispatch(SearchActions.selectProductsWithFiles({ productFiles }));
  }

  clearSelectedProductsWithFiles(): void {
    this.store.dispatch(SearchActions.clearSelectedProductsWithFiles());
  }

  removeSelectedProductsWithFiles(productIds: number[]): void {
    this.store.dispatch(SearchActions.removeSelectedProductsWithFiles({ productIds }));
  }
}
