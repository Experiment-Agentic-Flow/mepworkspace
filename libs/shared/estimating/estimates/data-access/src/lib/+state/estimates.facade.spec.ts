import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { of, EMPTY } from 'rxjs';

import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { Region, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

import * as EstimateActions from './estimates.actions';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState, EstimatePartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import {
  DRAFT,
  Estimate,
  EstimateWithCustomerId,
  LaborUnits,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: MockStore<EstimatePartialState>;

  beforeEach(() => {
    const initialState = {
      estimates: {
        loadedEstimates: [
          <Estimate>{
            id: 'estimateId',
            name: 'estname',
            isDeleted: false,
            measurementSystem: null,
            projectId: 'projectId',
            estimateid: 'estimateid',
            estimatorName: 'estimatorName',
            dueDate: null,
            createdDate: new Date(),
            laborUnits: LaborUnits.TrimbleLabor,
            priceUpdateAvailable: null,
            datePriceUpdateAvailable: new Date(),
            physicalDrawings: [],
            currency: null,
            mcaaLaborChosen: false,
            region: 'US',
            industry: 'Mechanical',
            status: DRAFT,
            contentLanguage: 'en',
            isModelBased: true,
          },
        ],
        loaded: false,
        selectedId: null,
        selectedEstimateLoaded: false,
        estimateLaborChangeSaving: false,
        selectedPhysicalDrawingId: null,
        estimatesNavigationList: {},
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
        selectedSubJob: null,
        loadedEstimate: { id: 'id' } as Estimate,
      } as EstimatesState,
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        EstimatesFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });

    store = TestBed.inject(Store) as MockStore<EstimatePartialState>;
    facade = TestBed.inject(EstimatesFacade);
  });

  describe('loadedEstimate$', () => {
    it('should return the loadedEstimate', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getLoadedEstimate) {
          return of({ id: 'id' } as Estimate);
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.loadedEstimate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual({ id: 'id' });
    });
  });

  describe('selectedEstimateId$', () => {
    it('should provide the selected estimate id from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedId) {
          return of('selected-id');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('selected-id');
    });
  });

  describe('selectedEstimateProjectId$', () => {
    it('should provide the selected estimate project id id from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedEstimateProjectId) {
          return of('selected-project-id');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateProjectId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('selected-project-id');
    });
  });

  describe('selectedEstimateLabor$', () => {
    it('should provide the labor units for the selected estimate from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getCurrentLaborUnits) {
          return of(LaborUnits.TrimbleLabor);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateLabor$.subscribe((val) => {
        emits.push(val);
      });
      expect(emits[0]).toBe(LaborUnits.TrimbleLabor);
    });
  });

  describe('selectedEstimatePhysicalDrawings$', () => {
    it('should provide the selected estimate physical Drawings from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedEstimatePhysicalDrawings) {
          return of(['drawing1', 'drawing2']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimatePhysicalDrawings$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['drawing1', 'drawing2']);
    });
  });

  describe('selectedPhysicalDrawing$', () => {
    it('should provide the selected estimate physical Drawings from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedPhysicalDrawing) {
          return of(['drawing1']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedPhysicalDrawing$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['drawing1']);
    });
  });

  it('loadAll() should dispatch a LoadEstimates', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.loadAll();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadEstimates());
  });

  it('loadEstimatesInfo() should dispatch a LoadEstimatesInfo', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.loadEstimatesInfo();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadEstimatesInfo());
  });

  it('unloadEstimate() should dispatch a unloadEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.unloadEstimate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.unloadEstimate());
  });

  it('selectPhysicalDrawing should dispatch a selectPhysicalDrawing action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.selectPhysicalDrawing('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectPhysicalDrawing({ drawingId: 'estimate-id' }));
  });

  it('LoadEstimate should dispatch a load estimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.loadEstimate('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadEstimate({ id: 'estimate-id' }));
  });

  it('allEstimates$ should return the list of estimates', () => {
    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      currency: Currency.USD,
      region: 'CA',
      industry: 'Electrical',
    };
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getAllEstimates) {
        return of(<Estimate[]>[estimate]);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.allEstimates$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits[0]).toEqual([estimate]);
  });

  it('currency$ should return the currency', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getCurrency) {
        return of(Currency.USD);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.currency$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([Currency.USD]);
  });

  it('currentStatus$ should return the status for the specified estimate id', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getCurrentStatus) {
        return of('Draft');
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);
    const emits = [];

    subject.currentStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual('Draft');
  });

  it('selectedEstimateRegion$ should return the region of the selected Estimate', () => {
    const region: Region = 'UK';
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getRegion) {
        return of(region);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.selectedEstimateRegion$.subscribe((res) => {
      emits.push(res);
    });
    expect(emits[0]).toEqual(region);
  });

  it('selectedEstimateIndustry$ should return the industry of the selected Estimate', () => {
    const industry = DiscriminatorIndustry.Electrical;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getIndustry) {
        return of(industry);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.selectedEstimateIndustry$.subscribe((res) => {
      emits.push(res);
    });
    expect(emits[0]).toEqual(industry);
  });

  it('isSpinnerVisible$ should return the spinner visibility', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getSpinnerState) {
        return of(false);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.isSpinnerVisible$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([false]);
  });

  it('isActionResultSuccessfull$ should return the edit state', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getActionResultState) {
        return of(false);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.isActionResultSuccessfull$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([false]);
  });

  it('loadThumbNails should dispatch a LoadEstimateFinalPricing action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.loadThumbNails(['estimateId']);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadThumbNails({ estimateIds: ['estimateId'] }));
  });

  it('createEstimate should dispatch CreateEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.createEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.createEstimate({ estimate: <Estimate>{ id: '1' } }));
  });

  it('editEstimate should dispatch EditEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.editEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.editEstimate({ estimate: <Estimate>{ id: '1' } }));
  });

  it('selectEstimate should dispatch a selectEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.selectEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectEstimate({ id: '1' }));
  });

  it('selectNextEstimate should dispatch a selectNextEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.selectNextEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.selectNextEstimate());
  });

  it('deleteEstimate should dispatch a EstimateDelete action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.deleteEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.deleteEstimate({ id: '1' }));
  });

  it('raiseApiError should dispatch a ApiErrorEstimates action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.raiseApiError('error');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.apiErrorEstimates({ error: 'error' }));
  });

  it('changeLaborSavingStatus should dispatch a ChangeLaborSavingStatus action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.changeLaborSavingStatus(true);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.changeLaborSavingStatus({ change: true }));
  });

  it('clearSelectedEstimate should dispatch a ClearSelectedEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.clearSelectedEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.clearSelectedEstimate());
  });

  it('isMetric$ should return the false if selected estimate is not metric scale', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getIsMetric) {
        return of(false);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);

    const emits = [];
    subject.isMetric$.subscribe((val) => {
      emits.push(val);
    });

    expect(emits).toEqual([false]);
  });

  it('selectSubJob should dispatch a selectSubJob action', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.selectSubJob(subJob);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectSubJob({ subJob }));
  });

  it('clearSelectedSubJob should dispatch a clearSelectedSubJob action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.clearSelectedSubJob();

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.clearSelectedSubJob());
  });

  describe('selectedEstimateSubJobs$', () => {
    it('should provide the selected estimate sub jobs from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSubJobs) {
          return of(['sub job 1', 'sub job 2']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateSubJobs$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['sub job 1', 'sub job 2']);
    });
  });

  describe('selectedSubJob$', () => {
    it('should provide the selected sub job from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getSelectedSubJob) {
          return of(['sub job 1']);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedSubJob$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(['sub job 1']);
    });
  });

  it('setNextSubJob should dispatch setNextSubJob action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.setNextSubJob('estimate-id', { id: 'sub-id', name: 'Sub Name' });

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(
      EstimateActions.setNextSubJob({
        estimateId: 'estimate-id',
        subJob: { id: 'sub-id', name: 'Sub Name' },
      })
    );
  });

  it('setNextEstimate should dispatch setNextEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    facade.setNextEstimate(<EstimateWithCustomerId>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.setNextEstimate({ estimate: <EstimateWithCustomerId>{ id: '1' } }));
  });

  describe('updateMeasurementAndIndustry$', () => {
    it('should dispatch updateMeasurementAndIndustry action', () => {
      const dispatchSpy = spyOn(store, 'dispatch');

      facade.updateMeasurementAndIndustry(
        'estimate-id',
        MeasurementSystem.MetricScale,
        DiscriminatorIndustry.Electrical
      );

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(
        EstimateActions.updateMeasurementAndIndustry({
          estimateId: 'estimate-id',
          systemOfMeasurement: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Electrical,
        })
      );
    });
  });
});
