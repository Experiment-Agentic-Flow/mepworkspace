import { createReducer, on } from '@ngrx/store';
import * as downloadFilesActions from './download-files.actions';
import {
  DownloadFile,
  DownloadHistory,
  Paginated,
  ReportFittingIssue,
  ReportFittingIssueProductInfo,
  ScreenDownloads,
} from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';

export const DOWNLOAD_FILES_FEATURE_KEY = 'downloadFiles';

export interface Vendorweb3dDownloadFilesState {
  downloadsList: ScreenDownloads;
  downloadHistory: Paginated<DownloadHistory>;
  downloadFiles: DownloadFile[];
  downloadCSV: string;
  reportFittingIssueProductInfo: ReportFittingIssueProductInfo;
  reportFittingIssue: ReportFittingIssue;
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
  reportFittingIssueProductInfo: {
    productId: null,
    fileType: null,
  },
  reportFittingIssue: {
    success: null,
  },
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
  reportFittingIssueProductInfo: {
    productId: null,
    fileType: null,
  },
  reportFittingIssue: {
    success: null,
  },
};

export const downloadFilesReducer = createReducer(
  downloadFilesInitialState,
  on(downloadFilesActions.updateDownloadsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(downloadFilesActions.addDownloads, (state, { productFiles, screenType }) => ({
    ...state,
    downloadsList: {
      ...state.downloadsList,
      items: uniqBy([...state.downloadsList.items, ...productFiles], 'id'),
      screenType: screenType,
      addedItemsCount: productFiles.length,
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
  on(downloadFilesActions.reportFittingIssueProductInfo, (state, { productId, fileType }) => ({
    ...state,
    reportFittingIssueProductInfo: {
      productId: productId,
      fileType: fileType,
    },
  })),
  on(downloadFilesActions.reportFittingIssueSuccess, (state) => ({
    ...state,
    reportFittingIssue: {
      success: true,
    },
  })),
  on(downloadFilesActions.reportFittingIssue, (state) => ({
    ...state,
    reportFittingIssue: {
      success: false,
    },
  })),
  on(downloadFilesActions.resetState, () => {
    return emptyStateCopy;
  })
);
