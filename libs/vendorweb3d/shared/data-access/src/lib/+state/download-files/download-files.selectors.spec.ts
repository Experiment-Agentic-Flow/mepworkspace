import { DOWNLOAD_FILES_FEATURE_KEY, Vendorweb3dDownloadFilesState } from './download-files.reducer';
import { getDownloadFilesState, downloadFilesQuery } from './download-files.selectors';
import {
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_EMPTY_STATE,
  MOCK_DOWNLOAD_FILES,
  ScreenDownloads,
  REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
  REPORT_FITTING_ISSUE_EMPTY_STATE,
} from '@hcworkspace/vendorweb3d/shared/model';

describe('Download Files Selectors', () => {
  let storeState: {
    downloadFiles: Vendorweb3dDownloadFilesState;
  };

  const MOCK_DOWNLOAD_LIST: ScreenDownloads = {
    items: [
      { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
    ],
    screenType: null,
    addedItemsCount: null,
  };

  beforeEach(() => {
    storeState = {
      downloadFiles: {
        downloadsList: MOCK_DOWNLOAD_LIST,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        downloadFiles: MOCK_DOWNLOAD_FILES,
        downloadCSV: '',
        reportFittingIssueProductInfo: REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      },
    };
  });

  describe('getDownloadFilesState', () => {
    it('should select the feature state', () => {
      const mockDownloadFilesState: Vendorweb3dDownloadFilesState = {
        downloadsList: MOCK_DOWNLOAD_LIST,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        downloadFiles: MOCK_DOWNLOAD_FILES,
        downloadCSV: '',
        reportFittingIssueProductInfo: REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      };
      const state = {
        [DOWNLOAD_FILES_FEATURE_KEY]: mockDownloadFilesState,
      };

      const result = getDownloadFilesState(state);
      expect(result).toBe(mockDownloadFilesState);
    });
  });

  describe('getDownloadsList', () => {
    it('should return downloads list', () => {
      const result = downloadFilesQuery.getDownloadsList(storeState);
      expect(result).toEqual(MOCK_DOWNLOAD_LIST);
    });

    it('should handle undefined download data', () => {
      storeState = {
        downloadFiles: {
          ...storeState.downloadFiles,
          downloadsList: undefined,
        },
      };
      const result = downloadFilesQuery.getDownloadsList(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getDownloadHistoryList', () => {
    it('should return the current download history', () => {
      const result = downloadFilesQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(DOWNLOAD_HISTORY_PAGINATED_OBJECT);
    });

    it('should handle empty download history list', () => {
      storeState = {
        downloadFiles: {
          ...storeState.downloadFiles,
          downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
        },
      };
      const result = downloadFilesQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(DOWNLOAD_HISTORY_EMPTY_STATE);
    });

    it('should handle undefined download history list', () => {
      storeState = {
        downloadFiles: {
          ...storeState.downloadFiles,
          downloadHistory: undefined,
        },
      };
      const result = downloadFilesQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getDownloadFiles', () => {
    it('should return the download files', () => {
      const result = downloadFilesQuery.getDownloadFiles(storeState);
      expect(result).toEqual(MOCK_DOWNLOAD_FILES);
    });
  });

  describe('getDownloadCSV', () => {
    it('should return the csv', () => {
      const result = downloadFilesQuery.getDownloadCSV(storeState);
      expect(result).toEqual('');
    });
  });

  describe('getDownloadHistoryLoading', () => {
    it('should return the loading state', () => {
      const result = downloadFilesQuery.getDownloadHistoryLoading(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getReportFittingIssueProductInfo', () => {
    it('should return report fitting issue product info', () => {
      const result = downloadFilesQuery.getReportFittingIssueProductInfo(storeState);
      expect(result).toEqual(REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE);
    });
  });

  describe('getIsReportIssueSuccess', () => {
    it('should return report issue success', () => {
      const result = downloadFilesQuery.getIsReportIssueSuccess(storeState);
      expect(result).toEqual(null);
    });
  });
});
