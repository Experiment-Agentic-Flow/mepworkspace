import { TestBed } from "@angular/core/testing";
import { HcuiEstimatesApiService } from "./hcui-estimates-api";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { HcuiEstimatesFacade } from "../+state/estimates.facade";
import { of } from "rxjs";

describe('HcuiEstimatesApiService', () => {
    beforeEach(() => {
      const hcuiEstimatesFacadeStub = {
        wbsTreeList$: [],
      };

      TestBed.configureTestingModule({
        providers: [
          HcuiEstimatesApiService,
          { provide: HcuiEstimatesFacade, useValue: hcuiEstimatesFacadeStub }
        ],
      });
    });
  
    describe('estimateWbsTreeList$', () => {
      it('should provide the currently estimate wbs tree list', () => {
        const wbsTreeListExpected = [
          <WorkBreakdownTree>{
            id: 'id1',
            name: 'Work Breakdown',
            color: 'red',
          },
        ];
        const hcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        hcuiEstimatesFacade.wbsTreeList$ = of(wbsTreeListExpected);
  
        const subject = TestBed.inject(HcuiEstimatesApiService);
        let estimateWbsTreeList;
        subject.estimateWbsTreeList$.subscribe((wbsTreeList) => (estimateWbsTreeList = wbsTreeList));
  
        expect(estimateWbsTreeList).toEqual(wbsTreeListExpected);
      });
    });
  });
  