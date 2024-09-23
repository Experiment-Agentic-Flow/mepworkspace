import { TestBed } from '@angular/core/testing';
import { EstimatesApiService } from './estimates-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesFacade } from '../+state/estimates.facade';
import { MockService } from 'ng-mocks';

describe('EstimatesApiService', () => {
  let estimatefacade: EstimatesFacade
  beforeEach(() => {
    estimatefacade = MockService(EstimatesFacade, {
      editEstimate: jest.fn(),
      clearSelectedEstimate: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: EstimatesFacade, useValue: estimatefacade },
        EstimatesApiService, provideMockStore({})
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedEstimateId$', () => {
    it('should provide the currently selected estimate id', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedId, 'estimate-id');

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimateId;
      subject.selectedEstimateId$.subscribe((estimateId) => (selectedEstimateId = estimateId));

      expect(selectedEstimateId).toEqual('estimate-id');
    });
  });

  describe('selectedEstimate$', () => {
    it('should provide the currently selected estimate', () => {
      const storeMock = TestBed.inject(MockStore);
      const selectedEstimateExpected =
        {
          id: 'PRODUCT-AAA',
          name: 'name',
        } as Estimate;

      storeMock.overrideSelector(estimatesQuery.getSelectedEstimate,
        selectedEstimateExpected);

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimate;
      subject.selectedEstimate$.subscribe((estimate) => (selectedEstimate = estimate));

      expect(selectedEstimate).toEqual(selectedEstimateExpected);
    });
  });

  describe('selectedSubJob$', () => {
    it('should provide the currently selected sub job', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedSubJob, {id: 'sub-job-id', name: 'sub-job-name'});

      const subject = TestBed.inject(EstimatesApiService);
      const emits = [];
      subject.selectedSubJob$.subscribe((estimateId) => emits.push(estimateId));

      expect(emits[0]).toEqual({id: 'sub-job-id', name: 'sub-job-name'});
    });
  });

  describe('laborUnits$', () => {
    [
      { laborUnits: LaborUnits.TrimbleLabor, expectedLaborUnits: LaborUnits.TrimbleLabor },
      { laborUnits: LaborUnits.MCAALabor, expectedLaborUnits: LaborUnits.MCAALabor },
      { laborUnits: LaborUnits.UKLabour, expectedLaborUnits: LaborUnits.TrimbleLabor },
      { laborUnits: LaborUnits.NECANormal, expectedLaborUnits: LaborUnits.NECANormal },
      { laborUnits: LaborUnits.NECADifficult, expectedLaborUnits: LaborUnits.NECADifficult },
      { laborUnits: LaborUnits.NECAVeryDifficult, expectedLaborUnits: LaborUnits.NECAVeryDifficult },      
    ].forEach((testCase) => {
      it('should provide the labor units of the currently selected estimate', () => {
        const storeMock = TestBed.inject(MockStore);
        const selectedEstimateExpected =
          {
            id: 'PRODUCT-AAA',
            name: 'name',
            laborUnits:  testCase.laborUnits,
          } as Estimate;
  
        storeMock.overrideSelector(estimatesQuery.getSelectedEstimate,
          selectedEstimateExpected);
  
        const subject = TestBed.inject(EstimatesApiService);
        const emits = [];
        subject.laborUnits$.subscribe((units) => emits.push(units));
  
        expect(emits).toEqual([testCase.expectedLaborUnits]);
      });
  
    });  
  });

  describe('editEstimate', () => {
    it('should call the facade to edit the estimate', () => {
      const estimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
      } as Estimate;

      const facade = TestBed.inject(EstimatesApiService);
      const facadeSpy = jest.spyOn(estimatefacade, 'editEstimate');

      facade.editEstimate(estimate);

      expect(facadeSpy).toHaveBeenCalledWith(estimate);
    });
  });

  describe('clearSelectedEstimate', () => {
    it('should call the facade to clear the selected estimate', () => {
      const facade = TestBed.inject(EstimatesApiService);
      const facadeSpy = jest.spyOn(facade.estimatefacade, 'clearSelectedEstimate');

      facade.clearSelectedEstimate();

      expect(facadeSpy).toHaveBeenCalled();
    });
  });

});
