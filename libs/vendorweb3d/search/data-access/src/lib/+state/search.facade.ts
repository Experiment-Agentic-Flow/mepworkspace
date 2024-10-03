import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { FiltersType } from '@hcworkspace/vendorweb3d/search/model';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);
  selectSchedule$ = this.store.select(searchQuery.getSelectSchedule);
  allProducts$ = this.store.select(searchQuery.getAllProducts);
  gridColumnCount$ = this.store.select(searchQuery.getGridColumnCount);
  downloadsList$ = this.store.select(searchQuery.getDownloadsList);
  filters$ = this.store.select(searchQuery.getFilters);
  getHideRouteFolderPopup$ = this.store.select(searchQuery.getHideRouteFolderPopup);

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

  loadProducts(searchWords: string, startIndex: number, recordCount: number) {
    this.store.dispatch(SearchActions.loadProducts({ searchWords, startIndex, recordCount }));
  }

  clearSearchResults() {
    this.store.dispatch(SearchActions.clearSearchResults());
  }

  setGridColumnCount(count: number): void {
    this.store.dispatch(SearchActions.setGridColumnCount({ count }));
  }

  addDownloads(productFiles: ProductFile[]): void {
    this.store.dispatch(SearchActions.addDownloads({ productFiles }));
  }

  removeDownload(productFileId: number): void {
    this.store.dispatch(SearchActions.removeDownload({ productFileId }));
  }

  clearDownloadsList(): void {
    this.store.dispatch(SearchActions.clearDownloadsList());
  }

  setFilters(filters: FiltersType): void {
    this.store.dispatch(SearchActions.setFilters({ filters }));
  }

  setHideRouteFolderPopup(value: boolean): void {
    this.store.dispatch(SearchActions.setHideRouterFolderPopup({ value }));
  }
}
