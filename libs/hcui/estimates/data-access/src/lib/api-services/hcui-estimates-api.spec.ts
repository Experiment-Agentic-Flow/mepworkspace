import { TestBed } from "@angular/core/testing";
import { HcuiEstimatesApiService } from "./hcui-estimates-api";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { hcuiEstimatesQuery } from "../+state/estimates.selectors";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";

describe('HcuiEstimatesApiService', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [HcuiEstimatesApiService, provideMockStore({})],
      });
    });
  
    afterEach(() => {
      TestBed.inject(MockStore).resetSelectors();
    });
  
    describe('estimateWbsTreeList$', () => {
      it('should provide the currently estimate wbs tree list', () => {
        const storeMock = TestBed.inject(MockStore);
        const wbsTreeListExpected = [
          <WorkBreakdownTree>{
            id: 'id1',
            name: 'Work Breakdown',
            color: 'red',
          },
        ];
        storeMock.overrideSelector(hcuiEstimatesQuery.getWbsTreeList, wbsTreeListExpected);
  
        const subject = TestBed.inject(HcuiEstimatesApiService);
        let estimateWbsTreeList;
        subject.estimateWbsTreeList$.subscribe((wbsTreeList) => (estimateWbsTreeList = wbsTreeList));
  
        expect(estimateWbsTreeList).toEqual(wbsTreeListExpected);
      });
    });
  });
  