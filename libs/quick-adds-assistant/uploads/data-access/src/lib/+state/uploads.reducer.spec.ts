import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';

const emptyPaginatedState = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: false,
};

describe('Uploads Reducer', () => {
  it('should return the initial state', () => {
    const result = uploadsReducer(undefined, { type: '@@INIT' } as any);
    expect(result).toEqual(initialState);
  });

  it('should update state on updateUploadsState', () => {
    const restoredState = { ...initialState, isFileUploading: true };
    const action = UploadsActions.updateUploadsState({ restoredState });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
  });

  it('should set uploading state and file name on uploadFile', () => {
    const file = { name: 'test.txt' } as File;
    const action = UploadsActions.uploadFile({ file });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
    expect(result.selectedFileName).toBe('test.txt');
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(false);
  });

  it('should set isFileUploaded true on uploadFileSuccess', () => {
    const action = UploadsActions.uploadFileSuccess();
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result.isFileUploading).toBe(false);
    expect(result.isFileUploaded).toBe(true);
  });

  it('should set failedToUploadFile true on uploadFileFailure', () => {
    const action = UploadsActions.uploadFileFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result.isFileUploading).toBe(false);
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(true);
  });

  it('should clear isFileUploaded on clearFileUploaded', () => {
    const action = UploadsActions.clearFileUploaded();
    const result = uploadsReducer({ ...initialState, isFileUploaded: true }, action);
    expect(result.isFileUploaded).toBe(false);
  });

  it('should set fileUploads.loading true on loadFileUploads', () => {
    const action = UploadsActions.loadFileUploads({ pageSize: 10, pageNumber: 1 });
    const result = uploadsReducer(initialState, action);
    expect(result.fileUploads.loading).toBe(true);
    expect(result.failedToLoadUploads).toBe(false);
  });

  it('should set fileUploads and lastLoadedAt on loadFileUploadsSuccess', () => {
    const uploads = { ...emptyPaginatedState, pageNumber: 1 };
    const action = UploadsActions.loadFileUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: null }, action);
    expect(result.fileUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBeInstanceOf(Date);
  });

  it('should set fileUploads to empty and failedToLoadUploads true on loadFileUploadsFailure', () => {
    const action = UploadsActions.loadFileUploadsFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, fileUploads: { ...emptyPaginatedState, loading: true } }, action);
    expect(result.fileUploads).toEqual(emptyPaginatedState);
    expect(result.failedToLoadUploads).toBe(true);
  });

  it('should clear fileUploads on clearFileUploads', () => {
    const action = UploadsActions.clearFileUploads();
    const result = uploadsReducer({ ...initialState, fileUploads: { ...emptyPaginatedState, loading: true } }, action);
    expect(result.fileUploads).toEqual(emptyPaginatedState);
  });

  it('should set reloadFileUploadsGrid true on reloadFileUploadsGrid', () => {
    const action = UploadsActions.reloadFileUploadsGrid();
    const result = uploadsReducer(initialState, action);
    expect(result.reloadFileUploadsGrid).toBe(true);
  });

  it('should set reloadFileUploadsGrid false on resetReloadFileUploads', () => {
    const action = UploadsActions.resetReloadFileUploads();
    const result = uploadsReducer({ ...initialState, reloadFileUploadsGrid: true }, action);
    expect(result.reloadFileUploadsGrid).toBe(false);
  });

  it('should set reloadResultUploadsGrid true on reloadResultUploadsGrid', () => {
    const action = UploadsActions.reloadResultUploadsGrid();
    const result = uploadsReducer(initialState, action);
    expect(result.reloadResultUploadsGrid).toBe(true);
  });

  it('should set reloadResultUploadsGrid false on resetReloadResultUploads', () => {
    const action = UploadsActions.resetReloadResultUploads();
    const result = uploadsReducer({ ...initialState, reloadResultUploadsGrid: true }, action);
    expect(result.reloadResultUploadsGrid).toBe(false);
  });

  it('should clear resultUploads on clearResultUploads', () => {
    const action = UploadsActions.clearResultUploads();
    const result = uploadsReducer(
      { ...initialState, resultUploads: { ...emptyPaginatedState, loading: true } },
      action
    );
    expect(result.resultUploads).toEqual(emptyPaginatedState);
  });

  it('should reset state on resetState', () => {
    const action = UploadsActions.resetState();
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result).toEqual(initialState);
  });

  it('should set isPaused false and selectedFileName on pauseFileUpload', () => {
    const action = UploadsActions.pauseFileUpload({ fileUploadId: 1, fileName: 'test.txt' });
    const result = uploadsReducer(initialState, action);
    expect(result.isPaused).toBe(false);
    expect(result.selectedFileName).toBe('test.txt');
  });

  it('should set isPaused true on pauseFileUploadSuccess', () => {
    const action = UploadsActions.pauseFileUploadSuccess();
    const result = uploadsReducer({ ...initialState, isPaused: false }, action);
    expect(result.isPaused).toBe(true);
  });

  it('should set isPaused false on pauseFileUploadFailure', () => {
    const action = UploadsActions.pauseFileUploadFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isPaused: true }, action);
    expect(result.isPaused).toBe(false);
  });

  it('should set isResumed false on resumeFileUpload', () => {
    const action = UploadsActions.resumeFileUpload({ fileUploadId: 1 });
    const result = uploadsReducer({ ...initialState, isResumed: true }, action);
    expect(result.isResumed).toBe(false);
  });

  it('should set isResumed true on resumeFileUploadSuccess', () => {
    const action = UploadsActions.resumeFileUploadSuccess();
    const result = uploadsReducer({ ...initialState, isResumed: false }, action);
    expect(result.isResumed).toBe(true);
  });

  it('should set isResumed false on resumeFileUploadFailure', () => {
    const action = UploadsActions.resumeFileUploadFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isResumed: true }, action);
    expect(result.isResumed).toBe(false);
  });

  it('should set isCancelled false and selectedFileName on cancelFileUpload', () => {
    const action = UploadsActions.cancelFileUpload({ fileUploadId: 1, fileName: 'test.txt' });
    const result = uploadsReducer(initialState, action);
    expect(result.isCancelled).toBe(false);
    expect(result.selectedFileName).toBe('test.txt');
  });

  it('should set isCancelled true on cancelFileUploadSuccess', () => {
    const action = UploadsActions.cancelFileUploadSuccess();
    const result = uploadsReducer({ ...initialState, isCancelled: false }, action);
    expect(result.isCancelled).toBe(true);
  });

  it('should set isCancelled false on cancelFileUploadFailure', () => {
    const action = UploadsActions.cancelFileUploadFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isCancelled: true }, action);
    expect(result.isCancelled).toBe(false);
  });

  it('should set selectedFileName and uploading state on uploadResult', () => {
    const files = [{ name: 'file1.txt' }, { name: 'file2.txt' }] as File[];
    const isTrainingData = true;
    const action = UploadsActions.uploadResult({ files, isTrainingData });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
    expect(result.selectedFileName).toContain('file1.txt');
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(false);
  });

  it('should set isFileUploaded true on uploadResultSuccess', () => {
    const action = UploadsActions.uploadResultSuccess();
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result.isFileUploading).toBe(false);
    expect(result.isFileUploaded).toBe(true);
  });

  it('should set failedToUploadFile true on uploadResultFailure', () => {
    const action = UploadsActions.uploadResultFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result.isFileUploading).toBe(false);
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(true);
  });

  it('should set resultUploads.loading true on loadResultUploads', () => {
    const action = UploadsActions.loadResultUploads({ pageSize: 10, pageNumber: 1 });
    const result = uploadsReducer(initialState, action);
    expect(result.resultUploads.loading).toBe(true);
    expect(result.failedToLoadUploads).toBe(false);
  });

  it('should set resultUploads and lastLoadedAt on loadResultUploadsSuccess', () => {
    const uploads = { ...emptyPaginatedState, pageNumber: 1 };
    const action = UploadsActions.loadResultUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: null }, action);
    expect(result.resultUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBeInstanceOf(Date);
  });

  it('should set resultUploads to empty and failedToLoadUploads true on loadResultUploadsFailure', () => {
    const action = UploadsActions.loadResultUploadsFailure({ errorMessage: 'fail' });
    const result = uploadsReducer(
      { ...initialState, resultUploads: { ...emptyPaginatedState, loading: true } },
      action
    );
    expect(result.resultUploads).toEqual(emptyPaginatedState);
    expect(result.failedToLoadUploads).toBe(true);
  });

  it('should set isCancelled false and selectedFileName on cancelResultUpload', () => {
    const action = UploadsActions.cancelResultUpload({ resultUploadId: 1, fileName: 'test.txt' });
    const result = uploadsReducer(initialState, action);
    expect(result.isCancelled).toBe(false);
    expect(result.selectedFileName).toBe('test.txt');
  });

  it('should set isCancelled true on cancelResultUploadSuccess', () => {
    const action = UploadsActions.cancelResultUploadSuccess();
    const result = uploadsReducer({ ...initialState, isCancelled: false }, action);
    expect(result.isCancelled).toBe(true);
  });

  it('should set isCancelled false on cancelResultUploadFailure', () => {
    const action = UploadsActions.cancelResultUploadFailure({ errorMessage: 'fail' });
    const result = uploadsReducer({ ...initialState, isCancelled: true }, action);
    expect(result.isCancelled).toBe(false);
  });

  it('should update resultUploads and set lastLoadedAt if lastLoadedAt is null or pageNumber === 1', () => {
    const uploads = {
      items: [],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 10,
      loading: false,
    };
    const action = UploadsActions.loadResultUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: null }, action);
    expect(result.resultUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBeInstanceOf(Date);
  });

  it('should not update lastLoadedAt if already set and pageNumber !== 1', () => {
    const previousDate = new Date('2023-01-01');
    const uploads = {
      items: [],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 2,
      pageSize: 10,
      loading: false,
    };
    const action = UploadsActions.loadResultUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: previousDate }, action);
    expect(result.resultUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBe(previousDate);
  });

  it('should set selectedFileName to the file name if one file is uploaded', () => {
    const file = { name: 'file1.txt' } as File;
    const isTrainingData = true;
    const action = UploadsActions.uploadResult({ files: [file], isTrainingData });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
    expect(result.selectedFileName).toBe('file1.txt');
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(false);
  });

  it('should set selectedFileName to the first file name and count if multiple files are uploaded', () => {
    const files = [{ name: 'file1.txt' }, { name: 'file2.txt' }, { name: 'file3.txt' }] as File[];
    const isTrainingData = true;
    const action = UploadsActions.uploadResult({ files, isTrainingData });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
    expect(result.selectedFileName).toBe('file1.txt, + 2');
    expect(result.isFileUploaded).toBe(false);
    expect(result.failedToUploadFile).toBe(false);
  });

  it('should update fileUploads and set lastLoadedAt if lastLoadedAt is null or pageNumber === 1', () => {
    const uploads = {
      items: [],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 10,
      loading: false,
    };
    const action = UploadsActions.loadFileUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: null }, action);
    expect(result.fileUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBeInstanceOf(Date);
  });

  it('should not update lastLoadedAt if already set and pageNumber !== 1', () => {
    const previousDate = new Date('2023-01-01');
    const uploads = {
      items: [],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 2,
      pageSize: 10,
      loading: false,
    };
    const action = UploadsActions.loadFileUploadsSuccess({ uploads });
    const result = uploadsReducer({ ...initialState, lastLoadedAt: previousDate }, action);
    expect(result.fileUploads).toEqual({ ...uploads, loading: false });
    expect(result.lastLoadedAt).toBe(previousDate);
  });

  it('should set selectedResultUploadIds with unique values', () => {
    const ids = ['a', 'b', 'a', 'c'];
    const action = UploadsActions.selectedResultUploadIds({ resultUploadIds: ids });
    const result = uploadsReducer(initialState, action);
    expect(result.selectedResultUploadIds).toEqual(['a', 'b', 'c']);
  });

  it('should overwrite previous selectedResultUploadIds', () => {
    const prevState = { ...initialState, selectedResultUploadIds: ['x', 'y'] };
    const ids = ['y', 'z'];
    const action = UploadsActions.selectedResultUploadIds({ resultUploadIds: ids });
    const result = uploadsReducer(prevState, action);
    expect(result.selectedResultUploadIds).toEqual(['y', 'z']);
  });

  it('should clear selectedResultUploadIds', () => {
    const prevState = { ...initialState, selectedResultUploadIds: ['a', 'b', 'c'] };
    const action = UploadsActions.clearSelectedResultUploads();
    const result = uploadsReducer(prevState, action);
    expect(result.selectedResultUploadIds).toEqual([]);
  });

  it('should set analyticsGeneratingInProgress true on generateAnalyticsReport', () => {
    const action = UploadsActions.generateAnalyticsReport({ resultUploadIds: ['id1', 'id2'] });
    const result = uploadsReducer(initialState, action);
    expect(result.analyticsGeneratingInProgress).toBe(true);
  });

  it('should set analyticsDownloadUrl and analyticsGeneratingInProgress false on generateAnalyticsReportSuccess', () => {
    const prevState = { ...initialState, analyticsGeneratingInProgress: true };
    const action = UploadsActions.generateAnalyticsReportSuccess({ downloadUrl: 'http://test.com/report.xlsx' });
    const result = uploadsReducer(prevState, action);
    expect(result.analyticsDownloadUrl).toBe('http://test.com/report.xlsx');
    expect(result.analyticsGeneratingInProgress).toBe(false);
  });

  it('should set analyticsGeneratingInProgress false on generateAnalyticsReportFailure', () => {
    const prevState = { ...initialState, analyticsGeneratingInProgress: true };
    const action = UploadsActions.generateAnalyticsReportFailure({ errorMessage: 'fail' });
    const result = uploadsReducer(prevState, action);
    expect(result.analyticsGeneratingInProgress).toBe(false);
  });

  it('should clear analyticsDownloadUrl on clearAnalyticsReportDownloadUrl', () => {
    const prevState = { ...initialState, analyticsDownloadUrl: 'http://test.com/report.xlsx' };
    const action = UploadsActions.clearAnalyticsReportDownloadUrl();
    const result = uploadsReducer(prevState, action);
    expect(result.analyticsDownloadUrl).toBeNull();
  });

  it('should set isDeletedFromTrainingData false, selectedFileName, and isDeletedFromTrainingDataFailed false on deleteFromTrainingData', () => {
    const action = UploadsActions.deleteFromTrainingData({ reportId: 23, reportName: 'test.pdf' });
    const state = uploadsReducer(initialState, action);
    expect(state.isDeletedFromTrainingData).toBe(false);
    expect(state.selectedFileName).toBe('test.pdf');
    expect(state.isDeletedFromTrainingDataFailed).toBe(false);
  });

  it('should set isDeletedFromTrainingData true on deleteFromTrainingDataSuccess', () => {
    const prevState = { ...initialState, isDeletedFromTrainingData: false };
    const action = UploadsActions.deleteFromTrainingDataSuccess();
    const state = uploadsReducer(prevState, action);
    expect(state.isDeletedFromTrainingData).toBe(true);
  });

  it('should set isDeletedFromTrainingDataFailed true on deleteFromTrainingDataFailure', () => {
    const prevState = { ...initialState, isDeletedFromTrainingDataFailed: false };
    const action = UploadsActions.deleteFromTrainingDataFailure({ errorMessage: 'fail' });
    const state = uploadsReducer(prevState, action);
    expect(state.isDeletedFromTrainingDataFailed).toBe(true);
  });
});
