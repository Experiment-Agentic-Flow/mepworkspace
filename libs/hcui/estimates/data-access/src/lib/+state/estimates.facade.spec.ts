import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate, HcuiEstimateViewModel, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { DRAFT, Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade, ngrxSignalr } from './estimates.facade';
import { EstimatesPartialState, HcuiEstimatesState } from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('HcuiEstimatesFacade', () => {
  const copyJobOrchestratorConfigStub = {
    copyJobSagaHubConfig: {
      url: 'test_url',
      hubName: 'duplicateEstimateTest',
    },
  };

  beforeEach(() => {
    const initialState: HcuiEstimatesState = {
      loadedEstimates: [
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
      allEstimatesInfo: [],
      loaded: false,
      selectedId: null,
      selectedEstimateLoaded: false,
      estimateLaborChangeSaving: false,
      selectedPhysicalDrawingId: null,
      estimatesNavigationList: {},
      isSpinnerVisible: false,
      isActionResultSuccessfull: false,
      hasEstimatesWithoutProject: false,
      managedEstimate: null,
    };
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        HcuiEstimatesFacade,
        provideMockStore({
          initialState,
        }),
        { provide: COPYJOB_SAGA_HUB_HOST_URI_BASE, useFactory: () => copyJobOrchestratorConfigStub },
      ],
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    it('hasEstimatesWithoutAProject$ should return true if there are estimates without a project', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getHasEstimatesWithoutAProject) {
          return of(true);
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
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getHasEstimatesWithoutAProject) {
          return of(false);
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

  describe('managedEstimate$', () => {
    it('should return the managed estimate from state', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const estimate = {
        id: 'estimate-id',
      } as HcuiEstimate;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === hcuiEstimatesQuery.getManagedEstimate) {
          return of(estimate);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];

      subject.managedEstimate$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(estimate);
    });
  });

  describe('methods', () => {
    it('should dispatch a manageEstimateWithNewProject action when manageEstimateWithNewProject is called', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      const subject = TestBed.inject(HcuiEstimatesFacade);
      subject.manageEstimateWithNewProject({ id: 'test' } as HcuiEstimateViewModel, PendingEstimateMode.Create, ManageEstimatePageFrom.AllEstimates);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate:{ id: 'test' } as HcuiEstimateViewModel,
          pendingEstimateMode: PendingEstimateMode.Create,
          managedEstimatePageFrom: ManageEstimatePageFrom.AllEstimates,
        })
      );
    });

    it('should dispatch a loadEstimatesByProjectId action when loadByProjectId is called', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      const subject = TestBed.inject(HcuiEstimatesFacade);
      subject.loadByProjectId('projectId');

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.loadEstimatesByProjectId({ projectId: 'projectId' })
      );
    });

    it('should dispatch a checkEstimatesWithoutProject action when checkEstimatesWithoutProject is called', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      const subject = TestBed.inject(HcuiEstimatesFacade);
      subject.checkEstimatesWithoutProject();

      expect(dispatchSpy).toHaveBeenCalledWith(HcuiEstimateActions.checkEstimatesWithoutProject());
    });

    it('should dispatch a getEstimateData action when getEstimateData is called', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => { });
      const expectedEstimateId = '123456';

      const subject = TestBed.inject(HcuiEstimatesFacade);
      subject.getEstimateData(expectedEstimateId);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.getEstimateData({ id: expectedEstimateId })
      );
    });
  });

  [
    {
      isNewProject: false,
      userId: 'userId112',
      projectInfo: { projectId: '11', projectName: undefined, trimbleConnectLicenseId: undefined },
    },
    { isNewProject: false, userId: 'userId112', projectInfo: undefined },
    {
      isNewProject: true,
      userId: 'userId112',
      projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
    },
    {
      isNewProject: false,
      userId: undefined,
      projectInfo: { projectId: '11', projectName: undefined, trimbleConnectLicenseId: undefined },
    },
    { isNewProject: false, userId: undefined, projectInfo: undefined },
    {
      isNewProject: true,
      userId: undefined,
      projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
    },
  ].forEach((data) => {
    it('duplicateEstimate() should dispatch an duplicateEstimate() action with the estimate id, isNewProject, userId and projectInfo', () => {
      const storeMock = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(HcuiEstimatesFacade);
      const estimateIdToCopyFrom = '112';
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };

      subject.duplicateEstimate(estimateIdToCopyFrom, estimate, data.isNewProject, data.userId, data.projectInfo);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        HcuiEstimateActions.duplicateEstimate({
          estimateIdToCopyFrom: estimateIdToCopyFrom,
          estimate: estimate,
          isNewProject: data.isNewProject,
          userId: data.userId,
          projectInfo: data.projectInfo,
        })
      );
    });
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
    const copyJobOrchestratorConfig = TestBed.inject(COPYJOB_SAGA_HUB_HOST_URI_BASE);
    spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(HcuiEstimatesFacade);

    const userId = 'userId112';
    subject.duplicateEstimateHubConnection(userId);

    const expectedHubConnection = {
      hubName: copyJobOrchestratorConfig.hubName,
      url: `${copyJobOrchestratorConfig.url}?userId=${userId}`,
      automaticReconnect: true,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectDuplicateEstimateHub() should dispatch a stopSignalRHub() action and call off for events', () => {
    const copyJobOrchestratorConfig = TestBed.inject(COPYJOB_SAGA_HUB_HOST_URI_BASE);
    spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();

    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(HcuiEstimatesFacade);

    const userId = 'userId112';
    subject.disconnectDuplicateEstimateHub(userId);

    const expectedHubConnection = {
      hubName: copyJobOrchestratorConfig.hubName,
      url: `${copyJobOrchestratorConfig.url}?userId=${userId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });

  it('should dispatch a loadCustomerEstimates action when loadCustomerEstimates is called', () => {
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

    const subject = TestBed.inject(HcuiEstimatesFacade);
    const allUserProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ];

    subject.loadCustomerEstimates(allUserProjects);
    expect(dispatchSpy).toHaveBeenCalledWith(
      HcuiEstimateActions.loadCustomerEstimates({ userProjects: allUserProjects })
    );
  });

  it('should dispatch a manageEstimate action when manageEstimate() is called', () => {
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

    const subject = TestBed.inject(HcuiEstimatesFacade);

    subject.manageEstimate('estimate-id');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(HcuiEstimateActions.manageEstimate({ id: 'estimate-id' }));
  });

  it('should dispatch a clearManagedEstimate action when clearManagedEstimate() is called', () => {
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

    const subject = TestBed.inject(HcuiEstimatesFacade);

    subject.clearManagedEstimate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(HcuiEstimateActions.clearManagedEstimate());
  });

  it('should dispatch a editEstimateFromAllEstimatesPage action when editEstimateFromAllEstimatesPage() is called', () => {
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});
    const estimate = {
      id: 'estimate-id',
    } as Estimate;
    const subject = TestBed.inject(HcuiEstimatesFacade);

    subject.editEstimateFromAllEstimatesPage(estimate);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate }));
  });

  it('should provide the managedEstimatePageFrom from state', () => {
    const managedEstimatePageFrom = ManageEstimatePageFrom.AllEstimates;

    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === hcuiEstimatesQuery.getManagedEstimatePageFrom) {
        return of(managedEstimatePageFrom);
      }

      return EMPTY;
    });

    const subject = TestBed.inject(HcuiEstimatesFacade);

    const emits = [];
    subject.managedEstimatePageFrom$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(managedEstimatePageFrom);
  });

  it('should dispatch a createEstimateWithWbs action when createEstimateWithWbs is called', () => {
    const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

    const subject = TestBed.inject(HcuiEstimatesFacade);
    const estimate = <any>{
      id: 'test1',
      name: 'Test estimate',
      isDeleted: false
    };

    subject.createEstimateWithWbs(estimate);
    expect(dispatchSpy).toHaveBeenCalledWith(
      HcuiEstimateActions.createEstimateWithWbs({ estimate })
    );
  });

});
