import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DOWNLOAD_FILES_FEATURE_KEY, Vendorweb3dDownloadFilesState } from './download-files.reducer';

// Lookup the 'Download Files' feature state managed by NgRx
export const getDownloadFilesState = createFeatureSelector<Vendorweb3dDownloadFilesState>(DOWNLOAD_FILES_FEATURE_KEY);

const getDownloadsList = createSelector(getDownloadFilesState, (state) => state.downloadsList);
const getDownloadHistoryList = createSelector(getDownloadFilesState, (state) => state.downloadHistory);
const getDownloadFiles = createSelector(getDownloadFilesState, (state) => state.downloadFiles);
const getDownloadCSV = createSelector(getDownloadFilesState, (state) => state.downloadCSV);
const getReportFittingIssueProductInfo = createSelector(
  getDownloadFilesState,
  (state) => state.reportFittingIssueProductInfo
);
export const getDownloadHistoryLoading = createSelector(
  getDownloadFilesState,
  (state) => state.downloadHistory.loading
);
export const getIsReportIssueSuccess = createSelector(
  getDownloadFilesState,
  (state) => state.reportFittingIssue.success
);

export const downloadFilesQuery = {
  getDownloadsList,
  getDownloadHistoryList,
  getDownloadFiles,
  getDownloadCSV,
  getDownloadHistoryLoading,
  getReportFittingIssueProductInfo,
  getIsReportIssueSuccess,
};
