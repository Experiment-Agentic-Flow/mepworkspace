import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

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
    const restoredState = { ...initialState, areFilesUploading: true };
    const action = UploadsActions.updateUploadsState({ restoredState });
    const result = uploadsReducer(initialState, action);
    expect(result.areFilesUploading).toBe(true);
  });

  it('should set areFilesUploading and uploadingFileNames for single file', () => {
    const file = { name: 'test.txt' } as File;
    const documentType = DocumentType.Catalog;
    const action = UploadsActions.uploadFiles({ files: [file], documentType });
    const state = uploadsReducer(initialState, action);
    expect(state.areFilesUploading).toBe(true);
    expect(state.uploadingFileNames).toBe('test.txt');
    expect(state.areFilesUploaded).toBe(false);
    expect(state.failedToUploadFiles).toBe(false);
  });

  it('should set areFilesUploading and uploadingFileNames for multiple files', () => {
    const file1 = { name: 'file1.csv' } as File;
    const file2 = { name: 'file2.csv' } as File;
    const file3 = { name: 'file3.csv' } as File;
    const documentType = DocumentType.Catalog;
    const action = UploadsActions.uploadFiles({ files: [file1, file2, file3], documentType });
    const state = uploadsReducer(initialState, action);
    expect(state.areFilesUploading).toBe(true);
    expect(state.uploadingFileNames).toBe('file1.csv, + 2');
    expect(state.areFilesUploaded).toBe(false);
    expect(state.failedToUploadFiles).toBe(false);
  });

  it('should handle uploadFilesComplete with mixed results', () => {
    const results = [
      { fileName: 'file1.csv', success: true },
      { fileName: 'file2.csv', success: false },
      { fileName: 'file3.csv', success: true },
    ];
    const action = UploadsActions.uploadFilesComplete({ results });
    const state = uploadsReducer(initialState, action);
    expect(state.areFilesUploading).toBe(false);
    expect(state.areFilesUploaded).toBe(true);
    expect(state.failedToUploadFiles).toBe(true);
    expect(state.successfulUploadsFileNames).toBe('file1.csv, + 1');
    expect(state.failedUploadsFileNames).toBe('file2.csv');
  });

  it('should handle uploadFilesComplete with all success', () => {
    const results = [
      { fileName: 'file1.csv', success: true },
      { fileName: 'file2.csv', success: true },
    ];
    const action = UploadsActions.uploadFilesComplete({ results });
    const state = uploadsReducer(initialState, action);
    expect(state.areFilesUploading).toBe(false);
    expect(state.areFilesUploaded).toBe(true);
    expect(state.failedToUploadFiles).toBe(false);
    expect(state.successfulUploadsFileNames).toBe('file1.csv, + 1');
    expect(state.failedUploadsFileNames).toBeUndefined();
  });

  it('should set successfulUploadsFileNames to the file name when only one file is successful', () => {
    const initial = {
      ...initialState,
      areFilesUploading: true,
      uploadingFileNames: 'single.txt',
    };
    const results = [
      { fileName: 'single.txt', success: true },
      { fileName: 'fail.txt', success: false, errorMessage: 'upload failed' },
    ];
    const state = uploadsReducer(initial, UploadsActions.uploadFilesComplete({ results }));
    expect(state.successfulUploadsFileNames).toBe('single.txt');
    expect(state.failedUploadsFileNames).toBe('fail.txt');
    expect(state.areFilesUploaded).toBe(true);
    expect(state.failedToUploadFiles).toBe(true);
  });

  it('should handle uploadFilesComplete with all failed', () => {
    const results = [
      { fileName: 'file1.csv', success: false },
      { fileName: 'file2.csv', success: false },
    ];
    const action = UploadsActions.uploadFilesComplete({ results });
    const state = uploadsReducer(initialState, action);
    expect(state.areFilesUploading).toBe(false);
    expect(state.areFilesUploaded).toBe(false);
    expect(state.failedToUploadFiles).toBe(true);
    expect(state.successfulUploadsFileNames).toBeUndefined();
    expect(state.failedUploadsFileNames).toBe('file1.csv, + 1');
  });

  it('should clear file uploaded state', () => {
    const prevState = {
      ...initialState,
      areFilesUploaded: true,
      successfulUploadsFileNames: 'file1.csv',
      failedUploadsFileNames: 'file2.csv',
    };
    const action = UploadsActions.clearFileUploaded();
    const state = uploadsReducer(prevState, action);
    expect(state.areFilesUploaded).toBe(false);
    expect(state.successfulUploadsFileNames).toBeNull();
    expect(state.failedUploadsFileNames).toBeNull();
  });

  it('should set fileUploads.loading true on loadFileUploads', () => {
    const action = UploadsActions.loadFileUploads({
      pageSize: 10,
      pageNumber: 1,
      sortBy: 'dateUploaded',
      sortDirection: 'asc',
    });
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
    const result = uploadsReducer({ ...initialState, areFilesUploading: true }, action);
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
    it('should set isDeleted to false and set uploadingFileNames on selectedFileName', () => {
      const action = UploadsActions.deleteFile({ fileId: 1, fileName: 'test.pdf' });
      const state = uploadsReducer(initialState, action);
      expect(state.isDeleted).toBe(false);
      expect(state.selectedFileName).toBe('test.pdf');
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

  it('should set catalogSuppliers and loading false on loadCatalogSuppliersSuccess', () => {
    const catalogSuppliers = {
      items: [{ id: '1', name: 'Supplier1' }],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 5,
    };
    const action = UploadsActions.loadCatalogSuppliersSuccess({ catalogSuppliers });
    const state = uploadsReducer(initialState, action);
    expect(state.catalogSuppliers.items).toEqual([{ id: '1', name: 'Supplier1' }]);
  });

  it('should clear catalogSuppliers on clearCatalogSuppliers', () => {
    const prevState = {
      ...initialState,
      catalogSuppliers: { ...initialState.catalogSuppliers, items: [{ id: '1', name: 'Supplier1' }] },
    };
    const action = UploadsActions.clearCatalogSuppliers();
    const state = uploadsReducer(prevState, action);
    expect(state.catalogSuppliers).toEqual(emptyPaginatedState);
  });

  it('should set catalogSuppliers.items to [] if action.catalogSuppliers.items is undefined', () => {
    const catalogSuppliers = {
      items: undefined,
      itemCount: 0,
      totalPages: 0,
      totalItems: 0,
      pageNumber: 1,
      pageSize: 5,
    };
    const action = UploadsActions.loadCatalogSuppliersSuccess({ catalogSuppliers });
    const state = uploadsReducer(initialState, action);
    expect(state.catalogSuppliers.items).toEqual([]);
  });

  it('should not change catalogSuppliers on loadCatalogSuppliersFailure', () => {
    const prevState = {
      ...initialState,
      catalogSuppliers: {
        items: [{ id: '1', name: 'Supplier1' }],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 5,
      },
    };
    const action = UploadsActions.loadCatalogSuppliersFailure({ errorMessage: 'fail' });
    const state = uploadsReducer(prevState, action);
    expect(state.catalogSuppliers).toEqual({
      items: [{ id: '1', name: 'Supplier1' }],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 5,
    });
  });

  it('should not change catalogSuppliers on loadCatalogSuppliers', () => {
    const prevState = {
      ...initialState,
      catalogSuppliers: {
        items: [{ id: '1', name: 'Supplier1' }],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 5,
      },
    };
    const action = UploadsActions.loadCatalogSuppliers({ pageSize: 5, pageNumber: 1 });
    const state = uploadsReducer(prevState, action);
    expect(state.catalogSuppliers).toEqual({
      items: [{ id: '1', name: 'Supplier1' }],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 5,
    });
  });
  
  it('should toggle toggleUploadsGridSearch from false to true', () => {
    const initial = { ...initialState, toggleUploadsGridSearch: false };
    const action = UploadsActions.toggleUploadsGridSearch();
    const result = uploadsReducer(initial, action);
    expect(result.toggleUploadsGridSearch).toBe(true);
  });

  it('should toggle toggleUploadsGridSearch from true to false', () => {
    const initial = { ...initialState, toggleUploadsGridSearch: true };
    const action = UploadsActions.toggleUploadsGridSearch();
    const result = uploadsReducer(initial, action);
    expect(result.toggleUploadsGridSearch).toBe(false);
  });

  it('should reset toggleUploadsGridSearch to false', () => {
    const initial = { ...initialState, toggleUploadsGridSearch: true };
    const action = UploadsActions.resetUploadsGridSearch();
    const result = uploadsReducer(initial, action);
    expect(result.toggleUploadsGridSearch).toBe(false);
  });
});

describe('uploadsReducer download and preview actions', () => {
  const initial: any = {
    ...initialState,
    isDownloading: false,
    selectedFileName: null,
    previewFile: { loading: true, fileBytes: null },
  };

  it('should set isDownloading true and selectedFileName on downloadFile', () => {
    const action = { type: '[Uploads] Download File', fileName: 'test.pdf' } as any;
    const state = uploadsReducer(initial, action);
    expect(state.isDownloading).toBe(true);
    expect(state.selectedFileName).toBe('test.pdf');
  });

  it('should set isDownloading false on downloadFileFailure', () => {
    const downloadingState = { ...initial, isDownloading: true };
    const action = { type: '[Uploads] Download File Failure' } as any;
    const state = uploadsReducer(downloadingState, action);
    expect(state.isDownloading).toBe(false);
    expect(state.failedToDownloadFile).toBe(true);
  });

  it('should set isDownloading false on downloadFileSuccess', () => {
    const downloadingState = { ...initial, isDownloading: true };
    const action = { type: '[Uploads] Download File Success' } as any;
    const state = uploadsReducer(downloadingState, action);
    expect(state.isDownloading).toBe(false);
  });

  it('should set previewFile on previewFileSuccess', () => {
    const prevState = { ...initial, previewFile: null };
    const testBytes = new ArrayBuffer(8);
    const action = { type: '[Uploads] Preview File Success', fileBytes: testBytes } as any;
    const state = uploadsReducer(prevState, action);
    expect(state.previewFile).toBe(testBytes);
  });

  it('should set failedToPreviewFile true on previewFileFailure', () => {
    const prevState = { ...initial, previewFile: null };
    const action = { type: '[Uploads] Preview File Failure' } as any;
    const state = uploadsReducer(prevState, action);
    expect(state.failedToPreviewFile).toBe(true);
  });

    it('should set failedToPreviewFile false on previewFile', () => {
    const action = { type: '[Uploads] Preview File' } as any;
    const state = uploadsReducer(initial, action);
    expect(state.failedToPreviewFile).toBe(false);
  });


  it('should set previewFile null on clearPreviewFile', () => {
    const action = { type: '[Uploads] Clear Preview File' } as any;
    const state = uploadsReducer(initial, action);
    expect(state.previewFile).toBe(null);
  });
});
