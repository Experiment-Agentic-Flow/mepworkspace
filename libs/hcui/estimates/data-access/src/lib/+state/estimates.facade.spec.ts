import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { of, EMPTY } from 'rxjs';

import { Currency } from '@hcworkspace/utils-common';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Region, DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';

import * as EstimateActions from './estimates.actions';
import { Estimate, draft, LaborUnits } from '../models';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState, EstimatePartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: MockStore<EstimatePartialState>;

  beforeEach(() => {
    const initialState: EstimatesState = {
      estimateList: [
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
          status: draft,
          contentLanguage: 'en',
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

  describe('estimateSetupUrlForEstimate$', () => {
    it('should provide the selected estimate, current estimate setup url from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getEstimateSetupNavigationUrl) {
          return of('/estimate-setup/test-link');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.estimateSetupUrlForEstimate$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe('/estimate-setup/test-link');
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

  describe('selectedEstimateWbsTreeList$', () => {
    it('should provide the selected estimate wbs tree list from state', () => {
      const wbsTreeList = <WorkBreakdownTree[]>[
        {
          color: 'red',
          id: 'treeId',
          name: 'WorkBreakdown',
        },
      ];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getWbsTreeList) {
          return of(wbsTreeList);
        }

        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.wbsTreeList$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(wbsTreeList);
    });
  });

  describe('hasOrphanedEstimates$', () => {
    it('should provide the the hasOrphanedEstimate status from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === estimatesQuery.getHasEstimatesWithoutAProject) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.hasEstimatesWithoutAProject$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toBe(true);
    });
  });

  it('loadAll() should dispatch a LoadEstimates', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadAll();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadEstimates());
  });

  it('selectPhysicalDrawing should dispatch a selectPhysicalDrawing action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.selectPhysicalDrawing('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectPhysicalDrawing({ drawingId: 'estimate-id' }));
  });

  it('LoadEstimate should dispatch a load estimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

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

  it('estimatesForProjectStatus$ should return the status for the the estimates in a project', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === estimatesQuery.getEstimatesForProjectStatus) {
        return of(ProjectStatus.DeleteAllEstimatesForProjectFailed);
      }
      return EMPTY;
    });

    const subject = new EstimatesFacade(store);
    const emits = [];

    subject.estimatesForProjectStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(ProjectStatus.DeleteAllEstimatesForProjectFailed);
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
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadThumbNails(['estimateId']);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.loadThumbNails({ estimateIds: ['estimateId'] }));
  });

  it('createEstimate should dispatch CreateEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = false;
    facade.createEstimate(<Estimate>{ id: '1' }, featureScheduleItems);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.createEstimate({ estimate: <Estimate>{ id: '1' }, featureScheduleItems }));
  });

  it('createEstimate should dispatch CreateEstimate action with featureScheduleItems set default value(true)', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = true;
    facade.createEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.createEstimate({ estimate: <Estimate>{ id: '1' }, featureScheduleItems }));
  });

  it('editEstimate should dispatch EditEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = false;
    facade.editEstimate(<Estimate>{ id: '1' }, featureScheduleItems);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.editEstimate({ estimate: <Estimate>{ id: '1' }, featureScheduleItems }));
  });

  it('editEstimate should dispatch EditEstimate action with featureScheduleItems default value(true)', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const featureScheduleItems = true;
    facade.editEstimate(<Estimate>{ id: '1' });

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.editEstimate({ estimate: <Estimate>{ id: '1' }, featureScheduleItems }));
  });

  it('selectEstimate should dispatch a EstimateSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.selectEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.selectEstimate({ id: '1' }));
  });

  it('deleteEstimate should dispatch a EstimateDelete action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.deleteEstimate('1');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.deleteEstimate({ id: '1' }));
  });

  it('raiseApiError should dispatch a ApiErrorEstimates action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.raiseApiError('error');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.apiErrorEstimates({ error: 'error' }));
  });

  it('changeLaborSavingStatus should dispatch a ChangeLaborSavingStatus action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.changeLaborSavingStatus(true);

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.changeLaborSavingStatus({ change: true }));
  });

  it('clearSelectedEstimate should dispatch a ClearSelectedEstimate action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.clearSelectedEstimate();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(EstimateActions.clearSelectedEstimate());
  });

  it('deleteAllEstimatesForProject should dispatch a DeleteAllEstimatesForProject action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.deleteAllEstimatesForProject('proj_123');

    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(EstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }));
  });
});
