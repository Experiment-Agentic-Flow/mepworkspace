import { Estimate } from "./Estimate"
import { EstimateDataSource } from './EstimateDataSource';
//import { TranslocoService } from '@ngneat/transloco';

describe('Mock Estimate', () => {
    let estimate: Estimate;

    beforeEach(() => {
        //TestBed.configureTestingModule({})
        //let trans:TranslocoService;
        estimate = new Estimate("@test", "test estimate");
    });

    it('should be created', () => {

        expect(estimate).toBeTruthy();
    });

    it('should be loaded', () => {
        EstimateDataSource.buildMockEstimate(estimate);

        expect(estimate.estimateItems.length).toBeGreaterThan(0);
        // expect(estimate.costTypes.length).toBeGreaterThan(0);
        // expect(estimate.wbsTypes.length).toBeGreaterThan(0);
        // expect(estimate.wbsItems.length).toBeGreaterThan(0);

    });
});
