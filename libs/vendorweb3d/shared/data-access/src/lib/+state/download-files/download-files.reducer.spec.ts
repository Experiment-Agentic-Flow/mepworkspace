import { Action } from '@ngrx/store';
import * as DownloadFilesActions from './download-files.actions';
import {
  ProductDetailsFile,
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_EMPTY_STATE,
  MOCK_DOWNLOAD_FILES,
  DOWNLOAD_LIST_EMPTY_STATE,
  DownloadScreenType,
  ScreenDownloads,
  REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
  REPORT_FITTING_ISSUE_EMPTY_STATE,
} from '@hcworkspace/vendorweb3d/shared/model';
import { downloadFilesReducer, downloadFilesInitialState } from './download-files.reducer';

describe('Download Files Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = downloadFilesReducer(
      {
        downloadsList: DOWNLOAD_LIST_EMPTY_STATE,
        downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
        downloadFiles: [],
        downloadCSV: null,
        reportFittingIssueProductInfo: REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      },
      action
    );

    expect(result).toStrictEqual(downloadFilesInitialState);
  });

  describe('Update Downloads State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        downloadHistory: {
          items: null,
          itemCount: 2,
          totalPages: 1,
          totalItems: 2,
          pageNumber: 1,
          pageSize: 10,
          loading: false,
        },
        downloadsList: {
          items: null,
          screenType: DownloadScreenType.ProductView,
          addedItemsCount: 2,
        },
        downloadFiles: null,
        downloadCSV: 'test.csv',
        reportFittingIssueProductInfo: {
          productId: null,
          fileType: null,
        },
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      };

      const action = DownloadFilesActions.updateDownloadsState({ restoredState });
      const currentState = {
        ...downloadFilesInitialState,
        downloadHistory: {
          ...downloadFilesInitialState.downloadHistory,
          loading: true,
        },
      };

      const newState = downloadFilesReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });

    it('should preserve state properties not included in the restored state', () => {
      const restoredState = {
        ...downloadFilesInitialState,
        downloadCSV: 'test1.csv',
      };

      const action = DownloadFilesActions.updateDownloadsState({ restoredState });
      const currentState = {
        ...downloadFilesInitialState,
        downloadCSV: 'test1.csv',
      };

      const newState = downloadFilesReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
      expect(newState.downloadHistory).toEqual(currentState.downloadHistory);
    });
  });

  describe('Add Downloads', () => {
    it('should add product files to downloadsList', () => {
      const productFiles: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
        { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
      ];

      const action = DownloadFilesActions.addDownloads({
        productFiles,
        screenType: DownloadScreenType.ProductView,
        addedItemsCount: productFiles.length,
      });
      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.downloadsList).toEqual({
        items: productFiles,
        screenType: DownloadScreenType.ProductView,
        addedItemsCount: productFiles.length,
        testField: null,
      });
    });
  });

  describe('Remove Download', () => {
    it('should remove a product file from downloadsList', () => {
      const initialDownloadsList: ScreenDownloads = {
        items: [
          { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
          { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
        ],
        screenType: DownloadScreenType.ProductPopup,
        addedItemsCount: 2,
      };
      const stateWithDownloads = {
        ...downloadFilesInitialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = '1';
      const action = DownloadFilesActions.removeDownload({ productFileId });
      const newState = downloadFilesReducer(stateWithDownloads, action);

      expect(newState.downloadsList.items).toEqual([
        { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
      ]);
    });

    it('should not change downloadsList if the productFileId does not exist', () => {
      const initialDownloadsList: ScreenDownloads = {
        items: [{ id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 }],
        screenType: DownloadScreenType.ProductPopup,
        addedItemsCount: null,
      };
      const stateWithDownloads = {
        ...downloadFilesInitialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = '3';
      const action = DownloadFilesActions.removeDownload({ productFileId });
      const newState = downloadFilesReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual(initialDownloadsList);
    });
  });

  describe('Clear Downloads List', () => {
    it('should clear the downloadsList', () => {
      const initialDownloadsList: ScreenDownloads = {
        items: [{ id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 }],
        screenType: DownloadScreenType.ProductPopup,
        addedItemsCount: null,
        testField: null,
      };
      const stateWithDownloads = {
        ...downloadFilesInitialState,
        downloadsList: initialDownloadsList,
      };

      const action = DownloadFilesActions.clearDownloadsList();
      const newState = downloadFilesReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual({ items: [], screenType: null, addedItemsCount: null, testField: null });
    });
  });

  describe('Clear Download Files', () => {
    it('should clear the downloadFiles', () => {
      const stateWithDownloads = {
        ...downloadFilesInitialState,
        downloadFiles: MOCK_DOWNLOAD_FILES,
      };

      const action = DownloadFilesActions.clearDownloadFiles();
      const newState = downloadFilesReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual({ items: [], screenType: null, addedItemsCount: null, testField: null });
    });
  });

  describe('Clear Download History', () => {
    it('should clear the downloadHistory', () => {
      const stateWithDownloads = {
        ...downloadFilesInitialState,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
      };

      const action = DownloadFilesActions.clearDownloadsHistory();
      const newState = downloadFilesReducer(stateWithDownloads, action);

      expect(newState.downloadHistory).toEqual(DOWNLOAD_HISTORY_EMPTY_STATE);
    });
  });

  describe('Load Download Files Success', () => {
    it('should set download files', () => {
      const action = DownloadFilesActions.downloadFilesSuccess({
        downloadFiles: MOCK_DOWNLOAD_FILES,
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadFiles).toEqual(MOCK_DOWNLOAD_FILES);
    });
  });

  describe('Load Download History', () => {
    it('should update the state with the load history', () => {
      const action = DownloadFilesActions.loadDownloadHistory({
        pageSize: 10,
        pageNumber: 1,
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.downloadHistory.loading).toBeTruthy();
    });

    it('should handle empty array value', () => {
      const action = DownloadFilesActions.loadDownloadHistorySuccess({
        downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.downloadHistory.items).toEqual([]);
    });
  });

  describe('Load Download History Success', () => {
    it('should set download history data with items when provided', () => {
      const action = DownloadFilesActions.loadDownloadHistorySuccess({
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadHistory).toEqual({
        ...DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        loading: false,
      });
      expect(newState.downloadHistory.items).toEqual(DOWNLOAD_HISTORY_PAGINATED_OBJECT.items);
    });

    it('should set download history to an empty array if no items are provided', () => {
      const action = DownloadFilesActions.loadDownloadHistorySuccess({
        downloadHistory: { ...DOWNLOAD_HISTORY_PAGINATED_OBJECT, items: [] },
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadHistory).toEqual({
        ...DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        loading: false,
        items: [],
      });
    });

    it('should handle undefined items gracefully', () => {
      const action = DownloadFilesActions.loadDownloadHistorySuccess({
        downloadHistory: { ...DOWNLOAD_HISTORY_PAGINATED_OBJECT, items: undefined },
      });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadHistory.items).toEqual([]);
      expect(newState.downloadHistory.loading).toBe(false);
    });
  });

  describe('Load Download History Failure', () => {
    it('should set download history loading to false', () => {
      const errorMessage = 'Error loading history';
      const action = DownloadFilesActions.loadDownloadHistoryFailure({ errorMessage });
      const result = downloadFilesReducer(downloadFilesInitialState, action);

      expect(result.downloadHistory.loading).toBeFalsy();
    });
  });

  describe('Download CSV', () => {
    it('should set csv data', () => {
      const text = '';
      const action = DownloadFilesActions.downloadCSVSuccess({ text });

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadCSV).toEqual('');
    });

    it('should clear csv data', () => {
      const action = DownloadFilesActions.clearDownloadCSV();

      const newState = downloadFilesReducer(downloadFilesInitialState, action);
      expect(newState.downloadCSV).toEqual(null);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...downloadFilesInitialState };
      const action = DownloadFilesActions.resetState();
      const result = downloadFilesReducer(downloadFilesInitialState, action);

      expect(result).toEqual(expectedResult);
    });
  });

  describe('Report Fitting Issue Product Info', () => {
    it('should set Report Fitting Issue Product Info', () => {
      const action = DownloadFilesActions.reportFittingIssueProductInfo({
        productId: 2,
        fileType: 'itm',
      });
      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.reportFittingIssueProductInfo).toEqual({
        productId: 2,
        fileType: 'itm',
      });
    });
  });

  describe('Report Fitting Issue', () => {
    it('should set Report Fitting Issue info', () => {
      const formData = new FormData();
      const action = DownloadFilesActions.reportFittingIssue({ formData });
      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.reportFittingIssue).toEqual({
        success: false,
      });
    });
  });

  describe('Report Fitting Issue Success', () => {
    it('should set Report Fitting Issue Success info', () => {
      const action = DownloadFilesActions.reportFittingIssueSuccess();
      const newState = downloadFilesReducer(downloadFilesInitialState, action);

      expect(newState.reportFittingIssue).toEqual({
        success: true,
      });
    });
  });
});
