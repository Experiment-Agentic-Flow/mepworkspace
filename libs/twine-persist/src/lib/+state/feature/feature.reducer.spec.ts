import { FeatureState, featureInitialState, featureReducer } from './feature.reducer';
import { FeatureFlagSuccess } from './feature.actions';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';

describe('Feature Reducer', () => {
  describe('valid Feature actions ', () => {
    it('should return set the list of known Feature', () => {
      const featureData = new FeatureToggleData();
      const action = new FeatureFlagSuccess(featureData);
      const result: FeatureState = featureReducer(featureInitialState, action);

      expect(result.flagsLoaded).toBe(true);
      expect(result.featureData).toBe(featureData);

      const identicalResult: FeatureState = featureReducer(result, action);
      expect(identicalResult.flagsLoaded).toBe(true);
      expect(identicalResult.featureData).toBe(featureData);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = featureReducer(undefined, action);

      expect(result).toBe(featureInitialState);
    });
  });
});
