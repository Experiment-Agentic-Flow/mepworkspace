import { Estimate } from "./Estimate"
import { EstimateDataSource } from './EstimateDataSource';

describe('Mock Estimate', () => {
    let estimate: Estimate;

    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");
    });

    it('should be created', () => {

        expect(estimate).toBeTruthy();
    });

    it('should be loaded', () => {
        EstimateDataSource.buildMockEstimate(estimate);

        expect(estimate.estimateItems.length).toBeGreaterThan(0);
    });
});
