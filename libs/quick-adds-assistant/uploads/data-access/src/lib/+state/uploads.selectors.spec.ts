import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';
import { getUploadsState } from './uploads.selectors';

describe('Uploads Selectors', () => {
  describe('getUploadsState', () => {
    it('should select the feature state', () => {
      const mockUploadsState: UploadsState = {};
      const state = {
        [UPLOADS_FEATURE_KEY]: mockUploadsState,
      };

      const result = getUploadsState(state);

      expect(result).toBe(mockUploadsState);
    });
  });
});