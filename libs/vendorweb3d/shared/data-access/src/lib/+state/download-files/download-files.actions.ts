import { createAction, props } from '@ngrx/store';
import {
  DownloadFile,
  DownloadHistory,
  FileDownloadParams,
  Paginated,
  ProductDetails,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dDownloadFilesState } from './download-files.reducer';

export const addDownloads = createAction(
  '[Downloads] Add Download',
  props<{
    productFiles: ProductDetailsFile[];
    screenType: string;
    addedItemsCount: number;
    previousDownloadsListLength: number;
  }>()
);
export const removeDownload = createAction('[Downloads] Remove Download', props<{ productFileId: string }>());
export const clearDownloadsList = createAction('[Downloads] Clear Downloads List');

export const downloadsEffectsInit = createAction('[Downloads] Init');
export const updateDownloadsState = createAction(
  '[Downloads] Update State',
  props<{ restoredState: Vendorweb3dDownloadFilesState }>()
);
export const resetState = createAction('[Downloads] Reset Downloads State');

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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const downloadFiles = createAction(
  '[DownloadFiles] Download Files',
  props<{ params: FileDownloadParams[]; challenge: string }>()
);
export const downloadFilesSuccess = createAction(
  '[DownloadFiles] Download Files Success',
  props<{ downloadFiles: DownloadFile[] }>()
);
export const downloadFilesFailure = createAction(
  '[DownloadFiles] Download Files Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const clearDownloadFiles = createAction('[DownloadFiles] Clear Download Files');

export const clearDownloadsHistory = createAction('[Downloads] Clear Downloads History');

export const downloadCSV = createAction('[DownloadCSV] Download CSV');
export const downloadCSVSuccess = createAction('[DownloadCSV] Download CSV Success', props<{ text: string }>());
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const downloadCSVFailure = createAction('[DownloadCSV] Download CSV Failure', props<{ errorMessage: any }>());

export const clearDownloadCSV = createAction('[ClearDownloadCSV] Clear Download CSV');

export const routePopupDoNotShow = createAction(
  '[Route Popup] Route Popup Do Not Show Again',
  props<{ routePopupDoNotShow: boolean }>()
);

export const applicationVersion = createAction(
  '[ApplicationVersion] Set Application Version',
  props<{ applicationVersion: number }>()
);

export const fetchLatestProductImage = createAction(
  '[fetchLatestProductImage] Fetch Latest Product Image',
  props<{ productId: number }>()
);

export const fetchLatestProductImageSuccess = createAction(
  '[fetchLatestProductImage] Fetch Latest Product Image Success',
  props<{ productDetails: ProductDetails }>()
);

export const fetchLatestProductImageFailure = createAction(
  '[fetchLatestProductImage] Fetch Latest Product Image Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);
