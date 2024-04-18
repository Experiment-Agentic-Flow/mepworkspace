import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade, ngrxSignalr } from './estimates.facade';
import { EstimatesPartialState } from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

describe('HcuiEstimatesFacade', () => {
  const copyJobOrchestratorConfigStub = {
    copyJobSagaHubConfig: {
      url: 'test_url',
      hubName: 'duplicateEstimateTest',
    },
  };
  let store: MockStore;
  let hcuiEstimatesFacade: HcuiEstimatesFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        HcuiEstimatesFacade,
        provideMockStore({}),
        { provide: COPYJOB_SAGA_HUB_HOST_URI_BASE, useFactory: () => copyJobOrchestratorConfigStub },
      ],
    });
    store = TestBed.inject(MockStore);
    hcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('estimatesForProjectStatus$', () => {
    it('estimatesForProjectStatus$ should return the status for the the estimates in a project', () => {
      store.overrideSelector(
        hcuiEstimatesQuery.getEstimatesForProjectStatus,
        DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed
      );
      const emits = [];

      hcuiEstimatesFacade.estimatesForProjectStatus$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed);
    });
  });

  describe('wbsTreeList$', () => {
    it('should provide the selected estimate wbs tree list from state', () => {
      const wbsTreeList = <WorkBreakdownTree[]>[
        {
          color: 'red',
          id: 'treeId',
          name: 'WorkBreakdown',
        },
      ];
      store.overrideSelector(hcuiEstimatesQuery.getWbsTreeList, wbsTreeList);

      const emits = [];
      hcuiEstimatesFacade.wbsTreeList$.subscribe((val) => {
        emits.push(val);
      });

      expect(emits[0]).toEqual(wbsTreeList);
    });
  });

  describe('pendingEstimate$', () => {
    it('should provide the pending estimate from state', () => {
      const pendingEstimate = {
        id: 'test',
      } as HcuiEstimate;
      store.overrideSelector(hcuiEstimatesQuery.getPendingEstimate, pendingEstimate);

      const emits = [];
      hcuiEstimatesFacade.pendingEstimate$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(pendingEstimate);
    });
  });

  describe('pendingEstimateMode$', () => {
    it('should provide the pending estimate mode from state', () => {
      store.overrideSelector(hcuiEstimatesQuery.getPendingEstimateMode, PendingEstimateMode.Create);

      const emits = [];
      hcuiEstimatesFacade.pendingEstimateMode$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(PendingEstimateMode.Create);
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    [true, false].forEach((value) =>
      it('should return hasEstimatesWithoutAProject from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getHasEstimatesWithoutAProject, value);
        const emits = [];

        hcuiEstimatesFacade.hasEstimatesWithoutAProject$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits[0]).toEqual(value);
      })
    );
  });

  describe('duplicateEstimateInformation$', () => {
    it('should provide the duplicateEstimateInformation from state', () => {
      const duplicateEstimateInformation = { success: true };
      store.overrideSelector(hcuiEstimatesQuery.getDuplicateEstimateInformation, duplicateEstimateInformation);

      const emits = [];
      hcuiEstimatesFacade.duplicateEstimateInformation$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(duplicateEstimateInformation);
    });
  });

  describe('isOnManageEstimate$', () => {
    [true, false].forEach((value) =>
      it('should return isOnManageEstimate from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getIsOnManageEstimate, value);
        const emits = [];

        hcuiEstimatesFacade.isOnManageEstimate$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits[0]).toEqual(value);
      })
    );
  });

  describe('methods', () => {
    it('manageEstimateWithNewProject() should dispatch a manageEstimateWithNewProject action', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      hcuiEstimatesFacade.manageEstimateWithNewProject(
        { id: 'test' } as HcuiEstimateViewModel,
        PendingEstimateMode.Create
      );

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate: { id: 'test' } as HcuiEstimateViewModel,
          pendingEstimateMode: PendingEstimateMode.Create,
        })
      );
    });

    it('createEstimateWithWbs() should dispatch a createEstimateWithWbs action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});
      const estimate = <any>{
        id: 'test1',
        name: 'Test estimate',
        isDeleted: false,
      };

      hcuiEstimatesFacade.createEstimateWithWbs(estimate);

      expect(dispatchSpy).toHaveBeenCalledWith(HcuiEstimateActions.createEstimateWithWbs({ estimate }));
    });

    it('checkEstimatesWithoutProject() should dispatch a checkEstimatesWithoutProject action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

      hcuiEstimatesFacade.checkEstimatesWithoutProject();

      expect(dispatchSpy).toHaveBeenCalledWith(HcuiEstimateActions.checkEstimatesWithoutProject());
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
        store.dispatch = jasmine.createSpy('dispatch');
        const estimateIdToCopyFrom = '112';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };

        hcuiEstimatesFacade.duplicateEstimate(
          estimateIdToCopyFrom,
          estimate,
          data.isNewProject,
          data.userId,
          data.projectInfo
        );

        expect(store.dispatch).toHaveBeenCalledWith(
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

    it('duplicateEstimateHubConnection() should dispatch a createSignalRHub() action', () => {
      const copyJobOrchestratorConfig = TestBed.inject(COPYJOB_SAGA_HUB_HOST_URI_BASE);
      spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
      store.dispatch = jasmine.createSpy('dispatch');

      const userId = 'userId112';
      hcuiEstimatesFacade.duplicateEstimateHubConnection(userId);

      const expectedHubConnection = {
        hubName: copyJobOrchestratorConfig.hubName,
        url: `${copyJobOrchestratorConfig.url}?userId=${userId}`,
        automaticReconnect: true,
      };
      expect(store.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });

    it('disconnectDuplicateEstimateHub() should dispatch a stopSignalRHub() action and call off for events', () => {
      const copyJobOrchestratorConfig = TestBed.inject(COPYJOB_SAGA_HUB_HOST_URI_BASE);
      spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();
      store.dispatch = jasmine.createSpy('dispatch');

      const userId = 'userId112';
      hcuiEstimatesFacade.disconnectDuplicateEstimateHub(userId);

      const expectedHubConnection = {
        hubName: copyJobOrchestratorConfig.hubName,
        url: `${copyJobOrchestratorConfig.url}?userId=${userId}`,
      };
      expect(store.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });

    [true, false].forEach((value) =>
      it('setIsOnManageEstimate() should dispatch a setIsOnManageEstimate action', () => {
        const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => {});

        hcuiEstimatesFacade.setIsOnManageEstimate(value);

        expect(dispatchSpy).toHaveBeenCalledWith(
          HcuiEstimateActions.setIsOnManageEstimate({ isOnManageEstimate: value })
        );
      })
    );
  });
});
