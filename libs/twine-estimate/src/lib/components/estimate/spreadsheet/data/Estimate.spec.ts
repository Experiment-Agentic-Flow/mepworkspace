import { EstimateItem, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
//import { WbsItem } from "./WbsItem"
import { WbsItemLike as WbsItem } from "./WbsLike"
import { WbsType } from "./WbsType"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
import { CostType } from './CostType';
//import { TranslocoTestingModule } from "@ngneat/transloco";
//import { async, TestBed } from "@angular/core/testing";
//import { TranslocoHelper } from './WbsItem.spec';

describe('Estimate', () => {
    let estimate: Estimate;

    // beforeEach(async(() => {
    //     TestBed.configureTestingModule({
    //         imports: [TranslocoTestingModule],
    //         providers: [TranslocoHelper.getServiceStub()]
    //     }).compileComponents();
    // }));

    beforeEach(() => {
        estimate = new Estimate("test", "test");//TranslocoHelper.createEstimate();
    });

    it('should be created', () => {
    
        expect(estimate).toBeTruthy();
    });

  
    it('can recalc', () => {
        const viewState: ViewState = new ViewState(undefined);

        EstimateDataSource.buildMockEstimate(estimate);

        let recs = estimate.estimateItems.getAll();
    
        //viewState.setViewRecs("dummy", recs, EstimateItemGroupRow.factory);
    
        let item = recs[0];
        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 0);

        let costItems = item.getCostItemsAsArray();

        costItems.forEach(ci => {
            ci.conversion = 0;
            ci.unitCost = 0;
            ci.rate = 0;
            ci.quantity = 0;
        });

        if (costItems.length) {
            let ci = costItems[0];
            ci.conversion = 10;
            ci.unitCost = 0;
            ci.rate = 20;
            ci.quantity = 0;
        }

        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("total"), 0);

        expect(item.total).toEqual(0);

        //viewState.overrideRecalOnFieldChange(EstimateItem.recalcOnFieldChange);
        //viewState.userChangedField(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 2000);

        //expect(item.total).toBeGreaterThan(0);    
    });


    it('ensure costType', () => {
        let ct: CostType;
        EstimateDataSource.buildMockEstimate(estimate);
    
        // set all
        estimate.costTypes.getAll().forEach(ct => ct.isDefaultType = true);

        estimate.ensureDefaultCostType();

        ct = estimate.getDefaultCostType();
        expect(ct).toBeTruthy();

        // first run corrects, second run just gets
        estimate.ensureDefaultCostType();
        ct = estimate.getDefaultCostType();

        expect(ct).toBeTruthy();

        //clear all
        estimate.costTypes.getAll().forEach(ct => ct.isDefaultType = false);

        estimate.ensureDefaultCostType();
        ct = estimate.getDefaultCostType();

        expect(ct).toBeTruthy();
  
    });

  
    it('ensure wbsType', () => {
        let wt: WbsType;
        EstimateDataSource.buildMockEstimate(estimate);
    
        // set all
        estimate.costTypes.getAll().forEach(wt => wt.isDefaultType = true);

        estimate.ensureKeyWbsType();

        wt = estimate.getKeyWbsType() as WbsType;
        expect(wt).toBeTruthy();

        //again
        estimate.ensureKeyWbsType();
        wt = estimate.getKeyWbsType() as WbsType;

        expect(wt).toBeTruthy();

        //clear all
        estimate.costTypes.getAll().forEach(wt => wt.isDefaultType = false);

        estimate.ensureKeyWbsType();
        wt = estimate.getKeyWbsType() as WbsType;

        expect(wt).toBeTruthy();
  
    });

});
