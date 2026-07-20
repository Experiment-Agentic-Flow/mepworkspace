import { Estimate } from './estimate';
import { EstimateDataSource } from './estimate-data-source';

describe('MockEstimate', () => {
  let estimate: Estimate;

  beforeEach(() => {
    estimate = new Estimate('@test', 'test estimate');
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(estimate).toBeTruthy();
    });
  });

  describe('buildMockEstimate', () => {
    it('should populate estimateItems with mock data when called with a valid estimate', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.estimateItems.length).toBeGreaterThan(0);
    });

    it('should populate costTypes with mock data when called with a valid estimate', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.costTypes.length).toBeGreaterThan(0);
    });

    it('should populate wbsTypes with mock data when called with a valid estimate', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.wbsTypes.length).toBeGreaterThan(0);
    });

    it('should populate wbsItems with mock data when called with a valid estimate', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.wbsItems.length).toBeGreaterThan(0);
    });

    it('should clear existing estimateItems before loading mock data when called with a populated estimate', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      const firstLoadCount = estimate.estimateItems.length;

      EstimateDataSource.buildMockEstimate(estimate);

      expect(estimate.estimateItems.length).toBe(firstLoadCount);
    });

    it('should limit estimateItems to maxItems when maxItems is provided', () => {
      const maxItems = 3;
      EstimateDataSource.buildMockEstimate(estimate, maxItems);

      expect(estimate.estimateItems.length).toBeLessThanOrEqual(maxItems);
    });

    it('should assign estimateId to each estimateItem when loaded', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      estimate.estimateItems.forEach((item) => {
        expect(item.estimateId).toBe('@test');
      });
    });

    it('should assign estimateId to each costType when loaded', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      estimate.costTypes.forEach((ct) => {
        expect(ct.estimateId).toBe('@test');
      });
    });
  });
});
