import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';
import { FilterParam, FiltersState } from '@hcworkspace/vendorweb3d/search/model';
import { FileDownloadParams, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);
  selectSchedule$ = this.store.select(searchQuery.getSelectSchedule);
  allProducts$ = this.store.select(searchQuery.getAllProducts);
  gridColumnCount$ = this.store.select(searchQuery.getGridColumnCount);
  downloadsList$ = this.store.select(searchQuery.getDownloadsList);
  filtersState$ = this.store.select(searchQuery.getFiltersState);
  filtersData$ = this.store.select(searchQuery.getFiltersData);
  getHideRouteFolderPopup$ = this.store.select(searchQuery.getHideRouteFolderPopup);
  downloadHistoryList$ = this.store.select(searchQuery.getDownloadHistoryList);
  downloadFiles$ = this.store.select(searchQuery.getDownloadFiles);

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  loadTreeData(): void {
    this.store.dispatch(SearchActions.loadTreeData());
  }

  toggleTreeView(toggleTreeView: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeView({ toggleTreeView }));
  }

  resetToggleTreeView() {
    this.store.dispatch(SearchActions.resetToggleTreeView());
  }

  selectSchedule(path: string, schedulePath: string): void {
    this.store.dispatch(SearchActions.selectSchedule({ selectedSchedule: { path, schedulePath } }));
  }

  loadProducts(mode: string, searchWords: string, pageSize: number, pageNumber: number, filters?: FilterParam[]) {
    this.store.dispatch(SearchActions.loadProducts({ mode, searchWords, pageSize, pageNumber, filters }));
  }

  clearSearchResults() {
    this.store.dispatch(SearchActions.clearSearchResults());
  }

  setGridColumnCount(count: number): void {
    this.store.dispatch(SearchActions.setGridColumnCount({ count }));
  }

  addDownloads(productFiles: ProductDetailsFile[]): void {
    this.store.dispatch(SearchActions.addDownloads({ productFiles }));
  }

  removeDownload(productFileId: string): void {
    this.store.dispatch(SearchActions.removeDownload({ productFileId }));
  }

  clearDownloadsList(): void {
    this.store.dispatch(SearchActions.clearDownloadsList());
  }

  setFiltersState(filtersState: FiltersState): void {
    this.store.dispatch(SearchActions.setFiltersState({ filtersState }));
  }

  loadFilters(): void {
    this.store.dispatch(SearchActions.loadFiltersData());
  }

  setHideRouteFolderPopup(value: boolean): void {
    this.store.dispatch(SearchActions.setHideRouteFolderPopup({ value }));
  }

  loadDownloadHistory(pageSize: number, pageNumber: number): void {
    this.store.dispatch(SearchActions.loadDownloadHistory({ pageSize, pageNumber }));
  }

  downloadFiles(files: FileDownloadParams[]): void {
    this.store.dispatch(SearchActions.downloadFiles({ params: files }));
  }

  clearDownloadFiles(): void {
    this.store.dispatch(SearchActions.clearDownloadFiles());
  }
}
