import { createReducer, on } from '@ngrx/store';
import * as downloadFilesActions from './download-files.actions';
import {
  DEFAULT_APPLICATION_VERSION,
  DownloadFile,
  DownloadHistory,
  Paginated,
  ProductDetails,
  ProductDetailsFile,
  ScreenDownloads,
} from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';

export const DOWNLOAD_FILES_FEATURE_KEY = 'downloadFiles';

export interface Vendorweb3dDownloadFilesState {
  downloadsList: ScreenDownloads;
  downloadHistory: Paginated<DownloadHistory>;
  downloadFiles: DownloadFile[];
  downloadCSV: string;
  routePopupDoNotShow: boolean;
  applicationVersion: number;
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
  downloadsList: {
    items: [],
    screenType: null,
    addedItemsCount: null,
    testField: null,
  },
  downloadFiles: [],
  downloadCSV: null,
  routePopupDoNotShow: false,
  applicationVersion: DEFAULT_APPLICATION_VERSION,
};

const emptyStateCopy: Vendorweb3dDownloadFilesState = {
  downloadHistory: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: true,
  },
  downloadsList: {
    items: [],
    screenType: null,
    addedItemsCount: null,
    testField: null,
  },
  downloadFiles: [],
  downloadCSV: null,
  routePopupDoNotShow: false,
  applicationVersion: DEFAULT_APPLICATION_VERSION,
};

const updateProductFiles = (item: ProductDetailsFile, productDetails: ProductDetails) => {
  if (item.productId === productDetails.id) {
    const image = productDetails.files.find((file) => file.fileType === item.fileType)?.image || item.image;
    return { ...item, image };
  }

  return item;
};

export const downloadFilesReducer = createReducer(
  downloadFilesInitialState,
  on(downloadFilesActions.updateDownloadsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(downloadFilesActions.addDownloads, (state, { productFiles, screenType, previousDownloadsListLength }) => ({
    ...state,
    downloadsList: {
      ...state.downloadsList,
      items: uniqBy([...state.downloadsList.items, ...productFiles], 'id'),
      screenType: screenType,
      addedItemsCount: productFiles.length,
      previousDownloadsListLength: previousDownloadsListLength,
    },
  })),
  on(downloadFilesActions.removeDownload, (state, { productFileId }) => ({
    ...state,
    downloadsList: {
      items: state.downloadsList.items.filter((file) => file.id !== productFileId),
      screenType: state.downloadsList.screenType,
      addedItemsCount: null,
    },
  })),
  on(downloadFilesActions.clearDownloadsList, (state) => {
    return {
      ...state,
      downloadsList: emptyStateCopy.downloadsList,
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
      downloadFiles: emptyStateCopy.downloadFiles,
    };
  }),
  on(downloadFilesActions.clearDownloadsHistory, (state) => {
    return {
      ...state,
      downloadHistory: emptyStateCopy.downloadHistory,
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
  }),
  on(downloadFilesActions.resetState, () => {
    return emptyStateCopy;
  }),
  on(downloadFilesActions.routePopupDoNotShow, (state, { routePopupDoNotShow }) => ({
    ...state,
    routePopupDoNotShow,
  })),
  on(downloadFilesActions.applicationVersion, (state, { applicationVersion }) => ({
    ...state,
    applicationVersion,
  })),
  on(downloadFilesActions.fetchLatestProductImageSuccess, (state, { productDetails }) => ({
    ...state,
    downloadsList: {
      ...state.downloadsList,
      items: state.downloadsList.items.map((item) => updateProductFiles(item, productDetails)),
    },
  })),
  on(downloadFilesActions.fetchLatestProductImageFailure, (state) => ({
    ...state,
  }))
);
