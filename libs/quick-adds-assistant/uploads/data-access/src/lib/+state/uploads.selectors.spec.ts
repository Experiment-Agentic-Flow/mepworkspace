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
        selectedFileName: null,
        lastLoadedAt: null,
        reloadFileUploadsGrid: false,
        reloadResultUploadsGrid: false,
        fileUploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
        resultUploads: {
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
        isResumed: false,
        isPaused: false,
        isCancelled: false,
        selectedResultUploadIds: [],
        analyticsDownloadUrl: null,
        analyticsGeneratingInProgress: false,
        selectionCleared: false,
        isDeletedFromTrainingData: false,
        isDeletedFromTrainingDataFailed: false,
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

  describe('getSelectedFileName', () => {
    it('should return the selected file name state', () => {
      const result = uploadsQuery.getSelectedFileName(storeState);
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

  describe('getResultUploads', () => {
    it('should return the resultUploads state', () => {
      const result = uploadsQuery.getResultUploads(storeState);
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

  describe('getReloadResultUploadsGrid', () => {
    it('should return the reloadResultUploadsGrid state', () => {
      const result = uploadsQuery.getReloadResultUploadsGrid(storeState);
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

  describe('getIsResumed', () => {
    it('should return the resume state', () => {
      const result = uploadsQuery.getIsResumed(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getIsPaused', () => {
    it('should return the pause state', () => {
      const result = uploadsQuery.getIsPaused(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getIsCancelled', () => {
    it('should return the cancel state', () => {
      const result = uploadsQuery.getIsCancelled(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getSelectedResultUploadIds', () => {
    it('should return the selectedResultUploadIds state', () => {
      const result = uploadsQuery.getSelectedResultUploadIds(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getAnalyticsDownloadUrl', () => {
    it('should return the analyticsDownloadUrl state', () => {
      const result = uploadsQuery.getAnalyticsDownloadUrl(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getAnalyticsGeneratingInProgress', () => {
    it('should return the analyticsGeneratingInProgress state', () => {
      const result = uploadsQuery.getAnalyticsGeneratingInProgress(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getSelectionCleared', () => {
    it('should return the selectionCleared state', () => {
      const result = uploadsQuery.getSelectionCleared(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getIsDeletedFromTrainingData', () => {
    it('should return the isDeletedFromTrainingData state', () => {
      const result = uploadsQuery.getIsDeletedFromTrainingData(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getIsDeletedFromTrainingDataFailed', () => {
    it('should return the isDeletedFromTrainingDataFailed state', () => {
      const result = uploadsQuery.getIsDeletedFromTrainingDataFailed(storeState);
      expect(result).toEqual(false);
    });
  });
});
