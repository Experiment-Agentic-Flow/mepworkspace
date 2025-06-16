import { TestBed } from '@angular/core/testing';
import { EstimatesApiService } from './estimates-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { estimatesQuery } from '../+state/estimates.selectors';
import { Estimate, LaborUnits, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

describe('EstimatesApiService', () => {
  let storeMock: MockStore;
  let subject: EstimatesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimatesApiService, provideMockStore({})],
    });

    storeMock = TestBed.inject(MockStore);
    subject = TestBed.inject(EstimatesApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedEstimateId$', () => {
    it('should provide the currently selected estimate id', () => {
      storeMock.overrideSelector(estimatesQuery.getSelectedId, 'estimate-id');

      let selectedEstimateId;
      subject.selectedEstimateId$.subscribe((estimateId) => (selectedEstimateId = estimateId));

      expect(selectedEstimateId).toEqual('estimate-id');
    });
  });

  describe('isMetric$', () => {
    it('should return true if is metric', () => {
      storeMock.overrideSelector(estimatesQuery.getIsMetric, true);

      let isMetricValue = false;
      subject.isMetric$.subscribe((isMetric) => (isMetricValue = isMetric));

      expect(isMetricValue).toEqual(true);
    });
  });

  describe('selectedEstimateMeasurementSystem$', () => {
    it('should return the selectedEstimateMeasurementSystem', () => {
      storeMock.overrideSelector(estimatesQuery.getSelectedEstimateMeasurementSystem, MeasurementSystem.UsScale);

      let measurementSystem;
      subject.selectedEstimateMeasurementSystem$.subscribe(
        (selectedEstimateMeasurementSystem) => (measurementSystem = selectedEstimateMeasurementSystem)
      );

      expect(measurementSystem).toEqual(MeasurementSystem.UsScale);
    });
  });

  describe('currency$', () => {
    it('should provide the currency', () => {
      storeMock.overrideSelector(estimatesQuery.getCurrency, Currency.USD);

      let currency;
      subject.currency$.subscribe((currencyValue) => (currency = currencyValue));

      expect(currency).toEqual(Currency.USD);
    });
  });

  describe('selectedEstimate$', () => {
    it('should provide the currently selected estimate', () => {
      const selectedEstimateExpected = {
        id: 'PRODUCT-AAA',
        name: 'name',
      } as Estimate;

      storeMock.overrideSelector(estimatesQuery.getSelectedEstimate, selectedEstimateExpected);

      let selectedEstimate;
      subject.selectedEstimate$.subscribe((estimate) => (selectedEstimate = estimate));

      expect(selectedEstimate).toEqual(selectedEstimateExpected);
    });
  });

  describe('selectedSubJob$', () => {
    it('should provide the currently selected sub job', () => {
      storeMock.overrideSelector(estimatesQuery.getSelectedSubJob, { id: 'sub-job-id', name: 'sub-job-name' });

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
        const selectedEstimateExpected = {
          id: 'PRODUCT-AAA',
          name: 'name',
          laborUnits: testCase.laborUnits,
        } as Estimate;

        storeMock.overrideSelector(estimatesQuery.getSelectedEstimate, selectedEstimateExpected);

        const emits = [];
        subject.laborUnits$.subscribe((units) => emits.push(units));

        expect(emits).toEqual([testCase.expectedLaborUnits]);
      });
    });
  });

  describe('updateSelectedEstimate', () => {
    it('should dispatch the updateSelectedEstimate action', () => {
      const estimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
      } as Estimate;
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.updateSelectedEstimate(estimate);

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.updateSelectedEstimate({ estimate }));
    });
  });

  describe('clearSelectedEstimate', () => {
    it('should dispatch the clearSelectedEstimate action', () => {
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.clearSelectedEstimate();

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.clearSelectedEstimate());
    });
  });

  describe('clearSelectedSubJob', () => {
    it('should dispatch the clearSelectedSubJob action', () => {
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.clearSelectedSubJob();

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.clearSelectedSubJob());
    });
  });

  describe('loadAllEstimatesInfo', () => {
    it('should dispatch the loadAllEstimatesInfo action', () => {
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.loadAllEstimatesInfo([]);

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.loadAllEstimatesInfo({ userProjects: [] }));
    });
  });

  describe('selectEstimate', () => {
    it('should dispatch the selectEstimate action', () => {
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      const estimate = { id: 'estimate-id' } as Estimate;
      subject.selectEstimate(estimate);

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.selectEstimate({ estimate }));
    });
  });

  describe('selectSubJob', () => {
    it('should dispatch the selectSubJob action', () => {
      let storeSpy = jest.spyOn(storeMock, 'dispatch');

      const subJob = { id: 'sub-job-id' } as SubJob;
      subject.selectSubJob(subJob);

      expect(storeSpy).toHaveBeenCalledWith(EstimateActions.selectSubJob({ subJob }));
    });
  });

  describe('selectedEstimateProjectId$', () => {
    it('should provide the currently selected estimate project id', (done) => {
      storeMock.overrideSelector(estimatesQuery.getSelectedEstimateProjectId, 'project-id');

      let selectedEstimateProjectId;
      subject.selectedEstimateProjectId$.subscribe((projectId) => {
        selectedEstimateProjectId = projectId;
        done();
      });

      expect(selectedEstimateProjectId).toEqual('project-id');
    });
  });

  describe('updateEstimateItemsScale', () => {
    it('should dispatch the updateEstimateItemsScale action', () => {
      const drawingId = 'drawing-123';
      const scaleMultiplierRatio = 2.5;
      const storeSpy = jest.spyOn(storeMock, 'dispatch');

      subject.updateEstimateItemsScale(drawingId, scaleMultiplierRatio);

      expect(storeSpy).toHaveBeenCalledWith(
        EstimateActions.updateEstimateItemsScale({ drawingId, scaleMultiplierRatio })
      );
    });
  });
});
