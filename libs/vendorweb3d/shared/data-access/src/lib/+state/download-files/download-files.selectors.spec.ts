import { DOWNLOAD_FILES_FEATURE_KEY, Vendorweb3dDownloadFilesState } from './download-files.reducer';
import { getDownloadFilesState, downloadFilesQuery } from './download-files.selectors';
import {
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_EMPTY_STATE,
  MOCK_DOWNLOAD_FILES,
  ScreenDownloads,
} from '@hcworkspace/vendorweb3d/shared/model';

describe('Download Files Selectors', () => {
  let storeState: {
    downloadFiles: Vendorweb3dDownloadFilesState;
  };

  const MOCK_DOWNLOAD_LIST: ScreenDownloads = {
    items: [
      { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
      { id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null },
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
        routePopupDoNotShow: false,
        applicationVersion: 2025,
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
        routePopupDoNotShow: false,
        applicationVersion: 2025,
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

  describe('getRoutePopupDoNotShow', () => {
    it('should return the current route popup do not show', () => {
      const result = downloadFilesQuery.getRoutePopupDoNotShow(storeState);
      expect(result).toEqual(false);
    });

    it('should handle undefined routePopupDoNotShow', () => {
      storeState = {
        downloadFiles: {
          ...storeState.downloadFiles,
          routePopupDoNotShow: undefined,
        },
      };
      const result = downloadFilesQuery.getRoutePopupDoNotShow(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getApplicationVersion', () => {
    it('should return the current application version', () => {
      const result = downloadFilesQuery.getApplicationVersion(storeState);
      expect(result).toEqual(2025);
    });

    it('should handle undefined applicationVersion', () => {
      storeState = {
        downloadFiles: {
          ...storeState.downloadFiles,
          applicationVersion: undefined,
        },
      };
      const result = downloadFilesQuery.getApplicationVersion(storeState);
      expect(result).toEqual(undefined);
    });
  });
});
