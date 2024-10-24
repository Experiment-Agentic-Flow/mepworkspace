import { TestBed } from '@angular/core/testing';
import { EstimatesApiService } from './estimates-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('EstimatesApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimatesApiService, provideMockStore({})],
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
      const selectedEstimateExpected = {
        id: 'PRODUCT-AAA',
        name: 'name',
      } as Estimate;

      storeMock.overrideSelector(estimatesQuery.getSelectedEstimate, selectedEstimateExpected);

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimate;
      subject.selectedEstimate$.subscribe((estimate) => (selectedEstimate = estimate));

      expect(selectedEstimate).toEqual(selectedEstimateExpected);
    });
  });

  describe('selectedSubJob$', () => {
    it('should provide the currently selected sub job', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedSubJob, { id: 'sub-job-id', name: 'sub-job-name' });

      const subject = TestBed.inject(EstimatesApiService);
      const emits = [];
      subject.selectedSubJob$.subscribe((estimateId) => emits.push(estimateId));

      expect(emits[0]).toEqual({ id: 'sub-job-id', name: 'sub-job-name' });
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
        const selectedEstimateExpected = {
          id: 'PRODUCT-AAA',
          name: 'name',
          laborUnits: testCase.laborUnits,
        } as Estimate;

        storeMock.overrideSelector(estimatesQuery.getSelectedEstimate, selectedEstimateExpected);

        const subject = TestBed.inject(EstimatesApiService);
        const emits = [];
        subject.laborUnits$.subscribe((units) => emits.push(units));

        expect(emits).toEqual([testCase.expectedLaborUnits]);
      });
    });
  });

  describe('editEstimate', () => {
    it('should dispatch the editEstimate action', () => {
      const estimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
      } as Estimate;
      const storeMock = TestBed.inject(MockStore);
      const subject = TestBed.inject(EstimatesApiService);
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.editEstimate(estimate);

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.editEstimate({ estimate }));
    });
  });

  describe('clearSelectedEstimate', () => {
    it('should dispatch the clearSelectedEstimate action', () => {
      const storeMock = TestBed.inject(MockStore);
      const subject = TestBed.inject(EstimatesApiService);
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.clearSelectedEstimate();

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.clearSelectedEstimate());
    });
  });

  describe('selectedEstimateProjectId$', () => {
    it('should provide the currently selected estimate project id', (done) => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(estimatesQuery.getSelectedEstimateProjectId, 'project-id');

      const subject = TestBed.inject(EstimatesApiService);
      let selectedEstimateProjectId;
      subject.selectedEstimateProjectId$.subscribe((projectId) => { 
        (selectedEstimateProjectId = projectId); 
        done();
      });

      expect(selectedEstimateProjectId).toEqual('project-id');
    });
  });
});
