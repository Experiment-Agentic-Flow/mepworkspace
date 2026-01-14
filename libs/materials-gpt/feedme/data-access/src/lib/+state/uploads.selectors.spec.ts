import * as selectors from './uploads.selectors';
import { UploadsState } from './uploads.reducer';

describe('uploads selectors', () => {
  const baseState: UploadsState = {
    areFilesUploading: false,
    areFilesUploaded: false,
    lastLoadedAt: new Date('2023-01-01T00:00:00Z'),
    uploadingFileNames: 'file1.csv',
    successfulUploadsFileNames: 'file1.csv',
    failedUploadsFileNames: 'file2.csv',
    selectedFileName: 'file2.csv',
    reloadFileUploadsGrid: false,
    fileUploads: {
      items: [],
      itemCount: 0,
      totalPages: 0,
      totalItems: 0,
      pageNumber: 1,
      pageSize: 10,
      loading: false,
    },
    catalogSuppliers: {
      items: [],
      itemCount: 0,
      totalPages: 0,
      totalItems: 0,
      pageNumber: 1,
      pageSize: 10,
      loading: false,
    },
    failedToLoadUploads: false,
    failedToUploadFiles: false,
    isDeleted: false,
    toggleUploadsGridSearch: false,
    previewFile: null,
    failedToDownloadFile: false,
    isDownloading: false,
    failedToPreviewFile: false,
  };

  it('should select areFilesUploading', () => {
    expect(selectors.getAreFilesUploading.projector(baseState)).toBe(false);
  });

  it('should select areFilesUploaded', () => {
    expect(selectors.getAreFilesUploaded.projector(baseState)).toBe(false);
  });

  it('should select lastLoadedAt', () => {
    expect(selectors.getLastLoadedAt.projector(baseState)).toEqual(new Date('2023-01-01T00:00:00Z'));
  });

  it('should select uploadingFileNames', () => {
    expect(selectors.getUploadingFileNames.projector(baseState)).toBe('file1.csv');
  });

  it('should select successfulUploadsFileNames', () => {
    expect(selectors.getSuccessfulUploadsFileNames.projector(baseState)).toBe('file1.csv');
  });

  it('should select failedUploadsFileNames', () => {
    expect(selectors.getFailedUploadsFileNames.projector(baseState)).toBe('file2.csv');
  });

  it('should select fileUploads', () => {
    expect(selectors.getFileUploads.projector(baseState)).toEqual(baseState.fileUploads);
  });

  it('should select reloadFileUploadsGrid', () => {
    expect(selectors.getReloadFileUploadsGrid.projector(baseState)).toBe(false);
  });

  it('should select failedToLoadUploads', () => {
    expect(selectors.getFailedToLoadUploads.projector(baseState)).toBe(false);
  });

  it('should select failedToUploadFiles', () => {
    expect(selectors.getFailedToUploadFiles.projector(baseState)).toBe(false);
  });

  it('should select isDeleted', () => {
    expect(selectors.getIsDeleted.projector(baseState)).toBe(false);
  });

  it('should select selectedFileName', () => {
    expect(selectors.getSelectedFileName.projector(baseState)).toBe('file2.csv');
  });

  it('should select catalogSuppliers', () => {
    expect(selectors.getCatalogSuppliers.projector(baseState)).toBe(baseState.catalogSuppliers);
  });

  it('should select toggleUploadsGridSearch', () => {
    expect(selectors.getToggleUploadsGridSearch.projector(baseState)).toBe(false);
  });

  it('should select previewFile', () => {
    expect(selectors.getPreviewFile.projector(baseState)).toBe(null);
  });

  it('should select isDownloading', () => {
    expect(selectors.getIsDownloading.projector(baseState)).toBe(false);
  });

  it('should select failedToDownloadFile', () => {
    expect(selectors.getFailedToDownloadFile.projector(baseState)).toBe(false);
  });

  it('should select failedToPreviewFile', () => {
    expect(selectors.getFailedToPreviewFile.projector(baseState)).toBe(false);
  });
});
