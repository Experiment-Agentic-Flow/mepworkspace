import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';
import { getUploadsState, uploadsQuery } from './uploads.selectors';

describe('Uploads Selectors', () => {
  let storeState: {
    uploads: UploadsState;
  };

  beforeEach(() => {
    storeState = {
      uploads: {
        isFileUploading: false,
        isFileUploaded: false,
        uploadingFileName: null,
        lastLoadedAt: null,
        reloadFileUploadsGrid: false,
        fileUploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
        failedToLoadUploads: false,
        failedToUploadFile: false,
        isDeleted: false,
      },
    };
  });

  describe('getUploadsState', () => {
    it('should select the feature state', () => {
      const mockUploadsState: UploadsState = { ...storeState.uploads };
      const state = {
        [UPLOADS_FEATURE_KEY]: mockUploadsState,
      };
      const result = getUploadsState(state);
      expect(result).toBe(mockUploadsState);
    });
  });

  describe('getIsFileUploading', () => {
    it('should return the uploading state', () => {
      const result = uploadsQuery.getIsFileUploading(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getLastLoadedAt', () => {
    it('should return the lastLoadedAt state', () => {
      const result = uploadsQuery.getLastLoadedAt(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getIsFileUploaded', () => {
    it('should return the uploaded state', () => {
      const result = uploadsQuery.getIsFileUploaded(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getUploadedFileName', () => {
    it('should return the uploading file name state', () => {
      const result = uploadsQuery.getUploadedFileName(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getFileUploads', () => {
    it('should return the fileUploads state', () => {
      const result = uploadsQuery.getFileUploads(storeState);
      expect(result).toEqual({
        items: [],
        itemCount: null,
        totalPages: null,
        totalItems: null,
        pageNumber: null,
        pageSize: null,
        loading: false,
      });
    });
  });

  describe('getReloadFileUploadsGrid', () => {
    it('should return the reloadFileUploadsGrid state', () => {
      const result = uploadsQuery.getReloadFileUploadsGrid(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getFailedToLoadUploads', () => {
    it('should return the failedToLoadUploads state', () => {
      const result = uploadsQuery.getFailedToLoadUploads(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getFailedToUploadFile', () => {
    it('should return the failedToUploadFile state', () => {
      const result = uploadsQuery.getFailedToUploadFile(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getIsDeleted', () => {
    it('should return the deleted state', () => {
      const result = uploadsQuery.getIsDeleted(storeState);
      expect(result).toEqual(false);
    });
  });
});
