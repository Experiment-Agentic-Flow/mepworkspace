import { createReducer, on } from '@ngrx/store';
import * as downloadFilesActions from './download-files.actions';
import { DownloadFile, DownloadHistory, Paginated, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';

export const DOWNLOAD_FILES_FEATURE_KEY = 'downloadFiles';

export interface Vendorweb3dDownloadFilesState {
  downloadsList: ProductDetailsFile[];
  downloadHistory: Paginated<DownloadHistory>;
  downloadFiles: DownloadFile[];
  downloadCSV: string;
}

export interface DownloadFilesPartialState {
  readonly [DOWNLOAD_FILES_FEATURE_KEY]: Vendorweb3dDownloadFilesState;
}

export const downloadFilesInitialState: Vendorweb3dDownloadFilesState = {
  downloadHistory: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: true,
  },
  downloadsList: [],
  downloadFiles: [],
  downloadCSV: null,
};

export const downloadFilesReducer = createReducer(
  downloadFilesInitialState,
  on(downloadFilesActions.addDownloads, (state, { productFiles }) => ({
    ...state,
    downloadsList: uniqBy([...state.downloadsList, ...productFiles], 'id'),
  })),
  on(downloadFilesActions.removeDownload, (state, { productFileId }) => ({
    ...state,
    downloadsList: state.downloadsList.filter((file) => file.id !== productFileId),
  })),
  on(downloadFilesActions.clearDownloadsList, (state) => {
    return {
      ...state,
      downloadsList: downloadFilesInitialState.downloadsList,
    };
  }),
  on(downloadFilesActions.loadDownloadHistory, (state) => ({
    ...state,
    downloadHistory: {
      ...state.downloadHistory,
      loading: true,
    },
  })),
  on(downloadFilesActions.loadDownloadHistorySuccess, (state, action) => ({
    ...state,
    downloadHistory: {
      ...action.downloadHistory,
      loading: false,
      items: [...(action.downloadHistory?.items ?? [])],
    },
  })),
  on(downloadFilesActions.loadDownloadHistoryFailure, (state) => {
    return {
      ...state,
      downloadHistory: {
        ...state.downloadHistory,
        loading: false,
      },
    };
  }),
  on(downloadFilesActions.downloadFilesSuccess, (state, { downloadFiles }) => ({
    ...state,
    downloadFiles: downloadFiles,
  })),
  on(downloadFilesActions.clearDownloadFiles, (state) => {
    return {
      ...state,
      downloadFiles: downloadFilesInitialState.downloadFiles,
    };
  }),
  on(downloadFilesActions.clearDownloadsHistory, (state) => {
    return {
      ...state,
      downloadHistory: downloadFilesInitialState.downloadHistory,
    };
  }),
  on(downloadFilesActions.downloadCSVSuccess, (state, { text }) => ({
    ...state,
    downloadCSV: text,
  })),
  on(downloadFilesActions.clearDownloadCSV, (state) => {
    return {
      ...state,
      downloadCSV: null,
    };
  })
);
