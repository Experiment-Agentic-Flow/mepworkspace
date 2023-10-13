import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { DRAFT, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade, ngrxSignalr } from './estimates.facade';
import { EstimatesPartialState, HcuiEstimatesState } from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { CopyJobOrchestratorConfig } from '../config/copyjob-orchestrator.config';

describe('HcuiEstimatesFacade', () => {
  const copyJobOrchestratorConfigStub = {
    coyJobSagaHubConfig:  {
      url: 'test_url',
      hubName: 'duplicateEstimateTest',
    }
  } as CopyJobOrchestratorConfig;

  beforeEach(() => {
    const initialState: HcuiEstimatesState = {
      estimateList: [
        <HcuiEstimate>{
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
        HcuiEstimatesFacade,
        provideMockStore({
          initialState,
        }),
        { provide: CopyJobOrchestratorConfig, useFactory: () => copyJobOrchestratorConfigStub },
      ],
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    it('hasEstimatesWithoutAProject$ should return true if there are estimates that are not V1 without a project', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const estimates = [
        <HcuiEstimate>{
          id: 'estimateId',
          name: 'estname',
          isDeleted: false,
          measurementSystem: null,
          projectId: '',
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
          version: 2,
        },
        {
          id: 'estimateId1',
          name: 'estname',
          isDeleted: false,
          measurementSystem: null,
          projectId: 'projectId1',
          estimateid: 'estimateid1',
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
          version: 1,
        },
      ];
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getHasEstimatesWithoutAProject) {
          return of(estimates);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(true);
    });

    it('hasEstimatesWithoutAProject$ should return false if there are not estimates without a project', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const estimates = [];
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getHasEstimatesWithoutAProject) {
          return of(estimates);
        }
        return EMPTY;
      });

       const subject = TestBed.inject(HcuiEstimatesFacade);
      
       const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(false);
    });

    it('hasEstimatesWithoutAProject$ should return false if there are only estimates without a project that are V1', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const estimates = [
        {
          id: 'estimateId1',
          name: 'estname',
          isDeleted: false,
          measurementSystem: null,
          projectId: 'projectId1',
          estimateid: 'estimateid1',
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
          version: 1,
        },
        {
          id: 'estimateId2',
          name: 'estname',
          isDeleted: false,
          measurementSystem: null,
          projectId: 'projectId2',
          estimateid: 'estimateid2',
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
        },
      ];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getHasEstimatesWithoutAProject) {
          return of(estimates);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(false);
    });
  });

  describe('estimatesForProjectStatus$', () => {
    it('estimatesForProjectStatus$ should return the status for the the estimates in a project', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getEstimatesForProjectStatus) {
          return of(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];

      subject.estimatesForProjectStatus$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed);
    });
  });

  describe('wbsTreeList$', () => {
    it('should provide the selected estimate wbs tree list from state', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;

      const wbsTreeList = <WorkBreakdownTree[]>[
        {
          color: 'red',
          id: 'treeId',
          name: 'WorkBreakdown',
        },
      ];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getWbsTreeList) {
          return of(wbsTreeList);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);

      const emits = [];
      subject.wbsTreeList$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(wbsTreeList);
    });
  });

  describe('pendingEstimate$', () => {
    it('should provide the pending estimate from state', () => {
      const pendingEstimate = {
        id: 'test',
      };

      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getPendingEstimate) {
          return of(pendingEstimate);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);

      const emits = [];
      subject.pendingEstimate$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(pendingEstimate);
    });
  });

  describe('pendingEstimateMode$', () => {
    it('should provide the pending estimate mode from state', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getPendingEstimateMode) {
          return of(PendingEstimateMode.Create);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);

      const emits = [];
      subject.pendingEstimateMode$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(PendingEstimateMode.Create);
    });
  });

  describe('methods', () => {
    it('should dispatch a manageEstimateWithNewProject action when manageEstimateWithNewProject is called', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      const subject = TestBed.inject(HcuiEstimatesFacade);
      subject.manageEstimateWithNewProject(<any>{ id: 'test' }, PendingEstimateMode.Create);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate: <any>{ id: 'test' },
          pendingEstimateMode: PendingEstimateMode.Create,
        })
      );
    });
  });

  it('duplicateEstimate() should dispatch an duplicateEstimate() action with the estimate id', () => {
    const storeMock = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(HcuiEstimatesFacade);
    const estimateId = '112';

    subject.duplicateEstimate(estimateId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(HcuiEstimateActions.duplicateEstimate({ estimateId: estimateId }));
  });

  it('should provide the duplicateEstimateInformation from state', () => {
    const duplicateEstimateInformation = { success: true };
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === hcuiEstimatesQuery.getDuplicateEstimateInformation) {
        return of(duplicateEstimateInformation);
      }

      return EMPTY;
    });

    const subject = TestBed.inject(HcuiEstimatesFacade);

    const emits = [];
    subject.duplicateEstimateInformation$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(duplicateEstimateInformation);
  });

  it('duplicateEstimateHubConnection() should dispatch a createSignalRHub() action', () => {
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.coyJobSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(HcuiEstimatesFacade);

    const userId = 'userId112';
    subject.duplicateEstimateHubConnection(userId);

    const expectedHubConnection = {
      hubName: copyJobOrchestratorConfig.coyJobSagaHubConfig.hubName,
      url: `${copyJobOrchestratorConfig.coyJobSagaHubConfig.url}?userId=${userId}`,
      automaticReconnect: true
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectDuplicateEstimateHub() should dispatch a stopSignalRHub() action and call off for events', () => {
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.coyJobSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();

    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(HcuiEstimatesFacade);

    const userId = 'userId112';
    subject.disconnectDuplicateEstimateHub(userId);

    const expectedHubConnection = {
      hubName: copyJobOrchestratorConfig.coyJobSagaHubConfig.hubName,
      url: `${copyJobOrchestratorConfig.coyJobSagaHubConfig.url}?userId=${userId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });
});
