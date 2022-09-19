import { EstimateItemsCommandNames } from './EstimateItemsCommandNames';

describe('EstimateItemsCommandNames', () => {
    it('coverage', () => {
        expect(EstimateItemsCommandNames.AddEstimateItems).toBeDefined();
        expect(EstimateItemsCommandNames.ManageTotalsPage).toBeDefined();
    })
})