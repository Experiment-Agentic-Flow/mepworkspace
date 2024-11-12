import { createAction, props } from '@ngrx/store';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import {
  DownloadFile,
  DownloadHistory,
  FileDownloadParams,
  Paginated,
  Product,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { FilterParam, Filters, FiltersState } from '@hcworkspace/vendorweb3d/search/model';

export const loadTreeData = createAction('[TreeView] Load Tree Data');
export const loadTreeDataSuccess = createAction('[TreeView] Load Tree Data Success', props<{ nodes: TreeNode[] }>());
export const loadTreeDataFailure = createAction('[TreeView] Load Tree Data Failure', props<{ errorMessage: any }>());

export const selectSchedule = createAction('[TreeView] Select Schedule', props<{ selectedSchedule: Schedule }>());

export const toggleTreeView = createAction('[TreeView] Toggle Tree View', props<{ toggleTreeView: boolean }>());
export const resetToggleTreeView = createAction('[TreeView] Reset Toggle Tree View');

export const projectsEffectsInit = createAction('[Search] Init');

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ mode: string; searchWords: string; pageSize: number; pageNumber: number; filters?: FilterParam[] }>()
);

export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{ products: Paginated<Product>; mode: string }>()
);

export const loadProductsFailure = createAction('[Search] Load Products Failure', props<{ errorMessage: any }>());

export const clearSearchResults = createAction('[Search] Clear Search Results');

export const setGridColumnCount = createAction('[Search] Grid Column Count', props<{ count: number }>());

export const addDownloads = createAction('[Downloads] Add Download', props<{ productFiles: ProductDetailsFile[] }>());
export const removeDownload = createAction('[Downloads] Remove Download', props<{ productFileId: string }>());
export const clearDownloadsList = createAction('[Downloads] Clear Downloads List');
export const setFiltersState = createAction('[Filter] Set Filters State', props<{ filtersState: FiltersState }>());
export const loadFiltersData = createAction('[Filters] Load Filters Data');
export const loadFiltersDataSuccess = createAction(
  '[Filters] Load Filters Data Success',
  props<{ filters: Filters }>()
);
export const loadFiltersDataFailure = createAction(
  '[Filters] Load Filters Data Failure',
  props<{ errorMessage: any }>()
);

export const loadDownloadHistory = createAction(
  '[DownloadHistory] Load Download History',
  props<{ pageSize: number; pageNumber: number }>()
);
export const loadDownloadHistorySuccess = createAction(
  '[DownloadHistory] Load Download History Success',
  props<{ downloadHistory: Paginated<DownloadHistory> }>()
);
export const loadDownloadHistoryFailure = createAction(
  '[DownloadHistory] Load Download History Failure',
  props<{ errorMessage: any }>()
);

export const downloadFiles = createAction('[DownloadFiles] Download Files', props<{ params: FileDownloadParams[] }>());
export const downloadFilesSuccess = createAction(
  '[DownloadFiles] Download Files Success',
  props<{ downloadFiles: DownloadFile[] }>()
);
export const downloadFilesFailure = createAction(
  '[DownloadFiles] Download Files Failure',
  props<{ errorMessage: any }>()
);

export const clearDownloadFiles = createAction('[DownloadFiles] Clear Download Files');

export const clearDownloadsHistory = createAction('[Downloads] Clear Downloads History');

export const downloadCSV = createAction('[DownloadCSV] Download CSV');
export const downloadCSVSuccess = createAction(
  '[DownloadCSV] Download CSV Success',
  props<{ text: string }>()
);
export const downloadCSVFailure = createAction(
  '[DownloadCSV] Download CSV Failure',
  props<{ errorMessage: any }>()
);

export const clearDownloadCSV = createAction('[ClearDownloadCSV] Clear Download CSV');
