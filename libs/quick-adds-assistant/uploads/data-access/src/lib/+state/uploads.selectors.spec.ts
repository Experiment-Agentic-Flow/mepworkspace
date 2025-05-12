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
        lastLoadedAt: null,
      },
    };
  });

  describe('getUploadsState', () => {
    it('should select the feature state', () => {
      const mockUploadsState: UploadsState = {
        isCsvUploading: false,
        lastLoadedAt: null,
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
});
