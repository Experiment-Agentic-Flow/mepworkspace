import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { Region, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

import * as EstimateActions from './estimates.actions';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState, EstimatePartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import {
  Estimate,
  EstimateInfo,
  EstimateWithCustomerId,
  LaborUnits,
  MeasurementSystem,
  PhysicalDrawing,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: MockStore<EstimatePartialState>;
  let dispatchSpy: jasmine.Spy;

  beforeEach(() => {
    const initialState = {
      selectedEstimate: null,
      loaded: false,
      selectedEstimateLoaded: false,
      estimateLaborChangeSaving: false,
      selectedPhysicalDrawingId: null,
      estimatesNavigationList: {},
      isSpinnerVisible: false,
      isActionResultSuccessfull: false,
      selectedSubJob: null,
    } as EstimatesState;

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
    dispatchSpy = spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('Properties', () => {
    [true, false].forEach((value) =>
      it('loaded$ should provide the loaded boolean from state that gives if allEstimatesInfo are loaded', () => {
        store.overrideSelector(estimatesQuery.getLoaded, value);

        const emits = [];
        facade.loaded$.subscribe((val) => {
          emits.push(val);
        });

        expect(emits[0]).toBe(value);
      })
    );

    it('allEstimatesInfo$ should provide the allEstimatesInfo from state', () => {
      const allEstimatesInfo: EstimateInfo[] = [
        { id: 'id1', name: 'estimate1', projectId: 'proj_1' },
        { id: 'id2', name: 'estimate2', projectId: 'proj_1' },
      ];
      store.overrideSelector(estimatesQuery.getEstimatesInfo, allEstimatesInfo);

      const emits = [];
      facade.allEstimatesInfo$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(allEstimatesInfo);
    });

    [true, false].forEach((value) =>
      it('selectedEstimateLoaded$ should provide the selectedEstimateLoaded boolean from state', () => {
        store.overrideSelector(estimatesQuery.getSelectedEstimateLoaded, value);

        const emits = [];
        facade.selectedEstimateLoaded$.subscribe((val) => {
          emits.push(val);
        });

        expect(emits[0]).toBe(value);
      })
    );

    it('selectedEstimate$ should provide the selected estimate from state', () => {
      const estimate = {
        id: 'id1',
        name: 'estimate1',
        projectId: 'proj_1',
        status: 'Draft',
      } as Estimate;
      store.overrideSelector(estimatesQuery.getSelectedEstimate, estimate);

      const emits = [];
      facade.selectedEstimate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(estimate);
    });

    it('selectedEstimateId$ should provide the selected estimate id from state', () => {
      store.overrideSelector(estimatesQuery.getSelectedId, 'selected-id');

      const emits = [];
      facade.selectedEstimateId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('selected-id');
    });

    it('selectedEstimateProjectId$ should provide the selected estimate project id from state', () => {
      store.overrideSelector(estimatesQuery.getSelectedEstimateProjectId, 'project-id');

      const emits = [];
      facade.selectedEstimateProjectId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('project-id');
    });

    it('isEstimateLinkedToProject$ should provide the is estimate linked to project from state', () => {
      store.overrideSelector(estimatesQuery.isEstimateLinkedToProject, true);

      const emits = [];
      facade.isEstimateLinkedToProject$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(true);
    });

    it('selectedEstimateMeasurementSystem$ should provide the measurementSystem of the selected estimate', () => {
      const measurementSystem = MeasurementSystem.MetricScale;
      store.overrideSelector(estimatesQuery.getSelectedEstimateMeasurementSystem, measurementSystem);

      const emits = [];
      facade.selectedEstimateMeasurementSystem$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(measurementSystem);
    });

    it('selectedEstimatePhysicalDrawings$ should provide the selected estimate physical Drawings from state', () => {
      const drawings = [{ id: 'drawing1' }, { id: 'drawing2' }] as PhysicalDrawing[];
      store.overrideSelector(estimatesQuery.getSelectedEstimatePhysicalDrawings, drawings);

      const emits = [];
      facade.selectedEstimatePhysicalDrawings$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(drawings);
    });

    it('selectedEstimateRegion$ should return the region of the selected Estimate', () => {
      const region: Region = 'UK';
      store.overrideSelector(estimatesQuery.getRegion, region);

      const emits = [];
      facade.selectedEstimateRegion$.subscribe((res) => {
        emits.push(res);
      });
      expect(emits[0]).toEqual(region);
    });

    it('selectedEstimateIndustry$ should return the industry of the selected Estimate', () => {
      const industry = DiscriminatorIndustry.Electrical;
      store.overrideSelector(estimatesQuery.getIndustry, industry);

      const emits = [];
      facade.selectedEstimateIndustry$.subscribe((res) => {
        emits.push(res);
      });
      expect(emits[0]).toEqual(industry);
    });

    it('selectedEstimateLabor$ should provide the labor units for the selected estimate from state', () => {
      store.overrideSelector(estimatesQuery.getCurrentLaborUnits, LaborUnits.TrimbleLabor);

      const emits = [];
      facade.selectedEstimateLabor$.subscribe((val) => {
        emits.push(val);
      });
      expect(emits[0]).toBe(LaborUnits.TrimbleLabor);
    });

    it('selectedPhysicalDrawing$ should provide the selected estimate physical Drawings from state', () => {
      const drawing = { id: 'drawing1' } as PhysicalDrawing;
      store.overrideSelector(estimatesQuery.getSelectedPhysicalDrawing, drawing);

      const emits = [];
      facade.selectedPhysicalDrawing$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(drawing);
    });

    it('selectedPhysicalDrawingId$ should provide the selected physical drawing id from state', () => {
      store.overrideSelector(estimatesQuery.getSelectedPhysicalDrawingId, 'drawing-id');

      const emits = [];
      facade.selectedPhysicalDrawingId$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('drawing-id');
    });

    it('estimateLaborChangeSaving$ should provide estimateLaborChangeSaving from state', () => {
      store.overrideSelector(estimatesQuery.getEstimateLaborChangeSaving, true);

      const emits = [];
      facade.estimateLaborChangeSaving$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(true);
    });

    it('currency$ should return the currency', () => {
      store.overrideSelector(estimatesQuery.getCurrency, Currency.USD);

      const emits = [];
      facade.currency$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits).toEqual([Currency.USD]);
    });

    it('currentStatus$ should return the status for the estimate', () => {
      store.overrideSelector(estimatesQuery.getCurrentStatus, () => 'Draft');

      const emits = [];

      facade.currentStatus$.subscribe((returnedFunction) => {
        const result = returnedFunction('id');
        emits.push(result);
      });

      expect(emits[0]).toEqual('Draft');
    });

    it('isSpinnerVisible$ should return the spinner visibility', () => {
      store.overrideSelector(estimatesQuery.getSpinnerState, false);
      const emits = [];

      facade.isSpinnerVisible$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits).toEqual([false]);
    });

    it('isActionResultSuccessfull$ should return the edit state', () => {
      store.overrideSelector(estimatesQuery.getActionResultState, false);

      const emits = [];
      facade.isActionResultSuccessfull$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits).toEqual([false]);
    });

    it('isMetric$ should return the false if selected estimate is not metric scale', () => {
      store.overrideSelector(estimatesQuery.getIsMetric, false);

      const emits = [];
      facade.isMetric$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits).toEqual([false]);
    });

    it('selectedEstimateSubJobs$ should provide the selected estimate sub jobs from state', () => {
      const subjobs = [{ id: 'sub job 1' }, { id: 'sub job 2' }] as SubJob[];
      store.overrideSelector(estimatesQuery.getSubJobs, subjobs);

      const emits = [];
      facade.selectedEstimateSubJobs$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(subjobs);
    });

    it('selectedSubJob$ should provide the selected sub job from state', () => {
      const subjob = { id: 'sub job 1' } as SubJob;
      store.overrideSelector(estimatesQuery.getSelectedSubJob, subjob);

      const emits = [];
      facade.selectedSubJob$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(subjob);
    });

    it('pendingUpdate$ should provide pendingUpdate from state', () => {
      const pendingUpdate = {
        estimateId: 'id',
      };
      store.overrideSelector(estimatesQuery.getPendingUpdate, pendingUpdate);

      const emits = [];
      facade.pendingUpdate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(pendingUpdate);
    });

    it('nextEstimate$ should provide the next estimate from state', () => {
      const estimate = {
        id: 'id',
        customerId: 'customer-id',
      } as EstimateWithCustomerId;
      store.overrideSelector(estimatesQuery.getNextEstimate, estimate);

      const emits = [];
      facade.nextEstimate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(estimate);
    });
  });

  it('loadAllEstimatesInfo() should dispatch a EstimateActions.loadAllEstimatesInfo', () => {
    const userProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ] as ProjectResponse[];
    facade.loadAllEstimatesInfo(userProjects);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadAllEstimatesInfo({ userProjects }));
  });

  it('createEstimate should dispatch CreateEstimate action', () => {
    facade.createEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.createEstimate({ estimate: <Estimate>{ id: '1' } }));
  });

  it('editEstimate should dispatch EditEstimate action', () => {
    facade.editEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.editEstimate({ estimate: <Estimate>{ id: '1' } }));
  });

  it('selectEstimate should dispatch a selectEstimate action', () => {
    facade.selectEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectEstimate({ id: '1' }));
  });

  it('selectNextEstimate should dispatch a selectNextEstimate action', () => {
    facade.selectNextEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.selectNextEstimate());
  });

  it('selectPhysicalDrawing should dispatch a selectPhysicalDrawing action', () => {
    facade.selectPhysicalDrawing('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectPhysicalDrawing({ drawingId: 'estimate-id' }));
  });

  it('deleteEstimate should dispatch a EstimateDelete action', () => {
    facade.deleteEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.deleteEstimate({ id: '1' }));
  });

  it('clearSelectedEstimate should dispatch a ClearSelectedEstimate action', () => {
    facade.clearSelectedEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.clearSelectedEstimate());
  });

  it('changeLaborSavingStatus should dispatch a ChangeLaborSavingStatus action', () => {
    facade.changeLaborSavingStatus(true);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.changeLaborSavingStatus({ change: true }));
  });

  it('raiseApiError should dispatch a ApiErrorEstimates action', () => {
    facade.raiseApiError('error');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.apiErrorEstimates({ error: 'error' }));
  });

  it('selectSubJob should dispatch a selectSubJob action', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    facade.selectSubJob(subJob);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectSubJob({ subJob }));
  });

  it('setNextSubJob should dispatch setNextSubJob action', () => {
    facade.setNextSubJob('estimate-id', { id: 'sub-id', name: 'Sub Name' });

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(
      EstimateActions.setNextSubJob({
        estimateId: 'estimate-id',
        subJob: { id: 'sub-id', name: 'Sub Name' },
      })
    );
  });

  it('clearSelectedSubJob should dispatch a clearSelectedSubJob action', () => {
    facade.clearSelectedSubJob();

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.clearSelectedSubJob());
  });

  it('setNextEstimate should dispatch setNextEstimate action', () => {
    facade.setNextEstimate(<EstimateWithCustomerId>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.setNextEstimate({ estimate: <EstimateWithCustomerId>{ id: '1' } }));
  });

  it('updateMeasurementAndIndustry should dispatch updateMeasurementAndIndustry action', () => {
    facade.updateMeasurementAndIndustry('estimate-id', MeasurementSystem.MetricScale, DiscriminatorIndustry.Electrical);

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
