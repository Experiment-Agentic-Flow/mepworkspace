import { Estimate } from './Estimate';
import { EstimateItem, EstimateItemGroupRow } from './EstimateItem';
import { EstimateViewManager } from "./EstimateViewManager"
//import { WbsItem } from "./WbsItem"
import { WbsItemLike as WbsItem } from "./WbsLike"
//import { WbsType } from "./WbsType"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
//import { UpdateToEstimate } from '../services/UpdateToEstimate';
//import { DeleteFromEstimate } from '../services/DeleteFromEstimate';
//import { AddItemToEstimate } from '../services/AddItemToEstimate';


// import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
// import { async, TestBed } from "@angular/core/testing";
// import { TranslocoHelper } from './WbsItem.spec';

describe('EstimateViewManager', () => {
    let estimateViewManager: EstimateViewManager;
    let estimate: Estimate;

    // beforeEach(async(() => {
    //     TestBed.configureTestingModule({
    //         imports: [TranslocoTestingModule],
    //         providers: [TranslocoHelper.getServiceStub()]
    //     }).compileComponents();
    // }));

    beforeEach(() => {
        estimate = new Estimate("", "");//TranslocoHelper.setup();
        EstimateDataSource.buildMockEstimate(estimate, 10);

        //estimateViewManager = new EstimateViewManager(new AddItemToEstimate(undefined, undefined), new DeleteFromEstimate(undefined), new UpdateToEstimate(undefined, undefined));
        estimateViewManager = new EstimateViewManager();
        estimateViewManager.viewRecParent = estimate;
    });

    it('should be created', () => {
   
        expect(estimateViewManager).toBeTruthy();
    });

    it('should createBlankItem', () => {
        
        let blank = estimateViewManager.createBlankItem(EstimateItem.typeId);

        expect(blank).toBeTruthy();

        blank = estimateViewManager.createBlankItem("junk");

        expect(blank).toBeFalsy();
    });

    it('should resolveToRecsAndField', () => {
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];

        let resolved = estimateViewManager.resolveToRecsAndField(item, "anything", EstimateItem.typeId);

        expect(resolved.viewRecs.length).toBeGreaterThan(0);

        resolved = estimateViewManager.resolveToRecsAndField(item, "anything", "some-other-typeId");
        expect(resolved.viewRecs.length).toBe(0);
    });


    it('should getViewRecs', () => {
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];

        let gotten = estimateViewManager.getViewRecs();

        expect(gotten).toBeTruthy();
        
        if (gotten) {
            expect(gotten.length).toBeGreaterThan(0);
        }
        
        estimateViewManager.viewRecParent = undefined;
        gotten = estimateViewManager.getViewRecs();
        if (gotten) {
            expect(gotten.length).toBe(0);
        }
    });
/*
   it('should fieldWasChanged', () => {
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];

        let resolved = estimateViewManager.fieldWasChanged(item, EstimateItem.nameof("takeoffQuantity"), 20, "test");

        expect(resolved).toBeTruthy();

        resolved = estimateViewManager.fieldWasChanged(undefined, EstimateItem.nameof("takeoffQuantity"), 20, "test");

        expect(resolved).toBeFalsy();

        estimateViewManager.updateToEstimate = undefined;
        resolved = estimateViewManager.fieldWasChanged(item, EstimateItem.nameof("takeoffQuantity"), 20, "test");

        expect(resolved).toBeTruthy();


   });
 */   

});