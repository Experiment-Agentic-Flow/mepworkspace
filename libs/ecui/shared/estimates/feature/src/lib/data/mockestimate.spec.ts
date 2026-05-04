import { Estimate } from "./Estimate"
import { EstimateDataSource } from './EstimateDataSource';

describe('MockEstimate', () => {
  let estimate: Estimate;

  beforeEach(() => {
    estimate = new Estimate("@test", "test estimate");
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(estimate).toBeTruthy();
    });
  });

  describe('buildMockEstimate', () => {
    it('should be loaded', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.estimateItems.length).toBeGreaterThan(0);
    });
  });
});
