import { TestBed } from "@angular/core/testing";
import { HcuiEstimatesApiService } from "./hcui-estimates-api.service";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { HcuiEstimatesFacade } from "../+state/estimates.facade";
import { EMPTY, of } from "rxjs";
import { Currency } from "@hcworkspace/shared/legacy/utils-common";
import { signal } from "@angular/core";

describe('HcuiEstimatesApiService', () => {
    beforeEach(() => {
      const hcuiEstimatesFacadeStub = {
        wbsTreeList$: [],
        currency$: EMPTY,
        clearSelectedEstimate: jest.fn(),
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

    it('should set currencySymbol$ with the currency from HcuiEstimatesFacade', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const expected: Currency = Currency.USD;
      estimatesFacade.currency$ = of(expected);
  
      const subject = TestBed.inject(HcuiEstimatesApiService);
      subject.alive = true;
      let currencySymbol;
      subject.currencySymbol$.subscribe((res) => currencySymbol = res);
  
      expect(currencySymbol).toEqual('$');
    });

    it('should set estimateWbsTreeList signal with the value from HcuiEstimatesFacade', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const wbsTreeListExpected = [
        <WorkBreakdownTree>{
          id: 'id1',
          name: 'Work Breakdown',
          color: 'red',
        },
      ];
      estimatesFacade.wbsTreeList = signal(wbsTreeListExpected);
  
      const subject = TestBed.inject(HcuiEstimatesApiService);
      subject.alive = true;     
  
      expect(subject.estimateWbsTreeList()).toEqual(wbsTreeListExpected);
    });

    describe('clearSelectedEstimate', () => {
      it('should delegate to the facade clearSelectedEstimate', () => {
        const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const subject = TestBed.inject(HcuiEstimatesApiService);

        subject.clearSelectedEstimate();

        expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
      });
    });

    describe('getEstimateWbsTreeByName', () => {
      it('should return the WBS tree with the matching name', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const wbsTreeList = [
          <WorkBreakdownTree>{
            id: 'id1',
            name: 'Work Breakdown',
            color: 'red',
          },
          <WorkBreakdownTree>{
            id: 'id2',
            name: 'WorkBreakdown2',
            color: 'blue',
          },
        ];
        estimatesFacade.wbsTreeList = signal(wbsTreeList);

        const subject = TestBed.inject(HcuiEstimatesApiService);

        const result = subject.getEstimateWbsTreeByName('WorkBreakdown2');

        expect(result).toEqual(wbsTreeList[1]);
        expect(result?.id).toBe('id2');
        expect(result?.name).toBe('WorkBreakdown2');
      });
    });
  });
  