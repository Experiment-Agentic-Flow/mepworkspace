import { EstimateItem, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
//import { WbsItem } from "./WbsItem"
import { WbsItemLike as WbsItem } from "./WbsLike"
//import { WbsType } from "./WbsType"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
import { TranslocoService } from '@ngneat/transloco';

describe('Mock Estimate', () => {
    let estimate: Estimate;
 
    beforeEach(() => {
        //TestBed.configureTestingModule({})
        let trans:TranslocoService;
        estimate = new Estimate("@test", "test estimate",trans);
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