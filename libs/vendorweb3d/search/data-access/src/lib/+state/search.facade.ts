import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';
import { FilterParam, Filters, FiltersState } from '@hcworkspace/vendorweb3d/search/model';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);
  toggleTreeViewBasicStructure$ = this.store.select(searchQuery.getIsBasicTreeViewStructure);
  selectSchedule$ = this.store.select(searchQuery.getSelectSchedule);
  allProducts$ = this.store.select(searchQuery.getAllProducts);
  filtersState$ = this.store.select(searchQuery.getFiltersState);
  filtersData$ = this.store.select(searchQuery.getFiltersData);
  selectProductsWithFiles$ = this.store.select(searchQuery.getSelectProductsWithFiles);
  productViewType$ = this.store.select(searchQuery.getProductViewType);
  productSuggestions$ = this.store.select(searchQuery.getProductSuggestions);

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  loadTreeData(isBasicTreeStructure: boolean): void {
    this.store.dispatch(SearchActions.loadTreeData({ isBasicTreeStructure }));
  }

  toggleTreeView(toggleTreeView: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeView({ toggleTreeView }));
  }

  toggleTreeViewBasicStructure(isBasicTreeStructure: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure }));
  }

  resetToggleTreeView() {
    this.store.dispatch(SearchActions.resetToggleTreeView());
  }

  selectSchedule(path: string, schedulePath: string, manufProductLine: number): void {
    this.store.dispatch(SearchActions.selectSchedule({ selectedSchedule: { path, schedulePath, manufProductLine } }));
  }

  clearSelectedSchedule(): void {
    this.store.dispatch(SearchActions.clearSelectedSchedule());
  }

  loadProducts(mode: string, searchWords: string, pageSize: number, pageNumber: number, filters?: FilterParam[]) {
    this.store.dispatch(SearchActions.loadProducts({ mode, searchWords, pageSize, pageNumber, filters }));
  }

  loadProductSuggestions(searchWords: string, filters?: FilterParam[]): void {
    this.store.dispatch(SearchActions.loadProductSuggestions({ searchWords, filters }));
  }
  
  clearSearchResults(): void {
    this.store.dispatch(SearchActions.clearSearchResults());
  }

  setFiltersState(filtersState: FiltersState): void {
    this.store.dispatch(SearchActions.setFiltersState({ filtersState }));
  }

  selectProductsWithFiles(productFiles: ProductDetails[]): void {
    this.store.dispatch(SearchActions.selectProductsWithFiles({ productFiles }));
  }

  clearSelectedProductsWithFiles(): void {
    this.store.dispatch(SearchActions.clearSelectedProductsWithFiles());
  }

  removeSelectedProductsWithFiles(productIds: number[]): void {
    this.store.dispatch(SearchActions.removeSelectedProductsWithFiles({ productIds }));
  }

  setProductViewType(viewType: string): void {
    this.store.dispatch(SearchActions.setProductViewType({ viewType }));
  }
}
