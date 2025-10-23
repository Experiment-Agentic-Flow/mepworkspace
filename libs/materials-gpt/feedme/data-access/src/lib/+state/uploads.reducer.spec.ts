import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';
import { DocumentType } from '@hcworkspace/materials-gpt/feedme/model';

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
    const documentType = DocumentType.Catalog; 
    const action = UploadsActions.uploadFile({ file, documentType });
    const result = uploadsReducer(initialState, action);
    expect(result.isFileUploading).toBe(true);
    expect(result.uploadingFileName).toBe('test.txt');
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

  it('should reset state on resetState', () => {
    const action = UploadsActions.resetState();
    const result = uploadsReducer({ ...initialState, isFileUploading: true }, action);
    expect(result).toEqual(initialState);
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

  describe('uploadsReducer delete file', () => {
  it('should set isDeleted to false and set uploadingFileName on deleteFile', () => {
    const action = UploadsActions.deleteFile({ fileId: 1, fileName: 'test.pdf' });
    const state = uploadsReducer(initialState, action);
    expect(state.isDeleted).toBe(false);
    expect(state.uploadingFileName).toBe('test.pdf');
  });

  it('should set isDeleted to true on deleteFileSuccess', () => {
    const prevState = { ...initialState, isDeleted: false };
    const action = UploadsActions.deleteFileSuccess();
    const state = uploadsReducer(prevState, action);
    expect(state.isDeleted).toBe(true);
  });

  it('should set isDeleted to false on deleteFileFailure', () => {
    const prevState = { ...initialState, isDeleted: true };
    const action = UploadsActions.deleteFileFailure({ errorMessage: 'fail' });
    const state = uploadsReducer(prevState, action);
    expect(state.isDeleted).toBe(false);
  });
});
});
