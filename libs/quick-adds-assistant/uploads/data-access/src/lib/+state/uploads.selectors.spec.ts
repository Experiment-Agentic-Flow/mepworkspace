import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';
import { getUploadsState, uploadsQuery } from './uploads.selectors';

describe('Uploads Selectors', () => {
  let storeState: {
    uploads: UploadsState;
  };

  beforeEach(() => {
    storeState = {
      uploads: {
        isCsvUploading: false,
        isCsvUploaded: false,
        uploadingFileName: null,
        lastLoadedAt: null,
        reloadUploads: false,
        uploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
        failedToLoadUploads: false,
        failedToUploadCSVFile: false,
        isResumed: false,
        isPaused: false,
        isCancelled: false,
      },
    };
  });

  describe('getUploadsState', () => {
    it('should select the feature state', () => {
      const mockUploadsState: UploadsState = {
        isCsvUploading: false,
        isCsvUploaded: false,
        uploadingFileName: null,
        lastLoadedAt: null,
        reloadUploads: false,
        uploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
        failedToLoadUploads: false,
        failedToUploadCSVFile: false,
        isResumed: false,
        isPaused: false,
        isCancelled: false,
      };
      const state = {
        [UPLOADS_FEATURE_KEY]: mockUploadsState,
      };

      const result = getUploadsState(state);

      expect(result).toBe(mockUploadsState);
    });
  });

  describe('getIsCsvUploading', () => {
    it('should return the loading state', () => {
      const result = uploadsQuery.getIsCsvUploading(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getLastLoadedAt', () => {
    it('should return the lastLoadedAt state', () => {
      const result = uploadsQuery.getLastLoadedAt(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getIsCsvUploaded', () => {
    it('should return the uploaded state', () => {
      const result = uploadsQuery.getIsCsvUploaded(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getUploadedFileName', () => {
    it('should return the uploaded file name state', () => {
      const result = uploadsQuery.getUploadedFileName(storeState);
      expect(result).toEqual(null);
    });
  });

  describe('getUploads', () => {
    it('should return the uploads state', () => {
      const result = uploadsQuery.getUploads(storeState);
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

  describe('getReloadUploads', () => {
    it('should return the reloadUploads state', () => {
      const result = uploadsQuery.getReloadUploads(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getFailedToLoadUploads', () => {
    it('should return the failedToLoadUploads state', () => {
      const result = uploadsQuery.getFailedToLoadUploads(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getFailedToUploadCSVFile', () => {
    it('should return the failedToUploadCSVFile state', () => {
      const result = uploadsQuery.getFailedToUploadCSVFile(storeState);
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
});
