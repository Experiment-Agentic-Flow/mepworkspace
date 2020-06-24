import { Estimate } from "./Estimate"
import { CostType } from './CostType';

describe('Cost Type', () => {
    let estimate: Estimate;
    let costType: CostType;
    
    beforeEach(() => {

    });

    it('default record', () => {
        costType = CostType.defaultRecord();
    
        expect(costType).toBeTruthy();
      
        expect(costType.defaultObjectKeys().length).toBeTruthy();
    });
});