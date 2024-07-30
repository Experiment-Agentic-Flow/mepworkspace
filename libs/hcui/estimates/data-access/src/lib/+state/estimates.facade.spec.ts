import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Estimate, EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';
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
      hubName: 'createEstimateTest',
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

  describe('createEstimateInformation$', () => {
    it('should provide the createEstimateInformation from state', () => {
      const createEstimateInformation = { success: true };
      store.overrideSelector(hcuiEstimatesQuery.getCreateEstimateInformation, createEstimateInformation);

      const emits = [];
      hcuiEstimatesFacade.createEstimateInformation$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(createEstimateInformation);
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

  describe('estimateToCreate$', () => {
    it('should provide the estimate to create from state', () => {
      const estimateToCreate = {
        transactionId: "transactionId",
        estimateViewModel: {} as EstimateViewModel,
        generateNewProject: undefined,
        projectInfo: {},
        templateEstimateId: "estimateId",
      };
      store.overrideSelector(hcuiEstimatesQuery.getEstimateToCreate, estimateToCreate);

      const emits = [];
      hcuiEstimatesFacade.estimateToCreate$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(estimateToCreate);
    });
  });


  describe('methods', () => {
    it('manageEstimateWithNewProject() should dispatch a manageEstimateWithNewProject action', () => {
      const store = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
      const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => { });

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


    [
      {
        isNewProject: false,
        projectInfo: { projectId: '11', projectName: undefined, trimbleConnectLicenseId: undefined },
      },
      { isNewProject: false, projectInfo: undefined },
      {
        isNewProject: true,
        projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
      },
      {
        isNewProject: false,
        projectInfo: { projectId: '11', projectName: undefined, trimbleConnectLicenseId: undefined },
      },
      { isNewProject: false, projectInfo: undefined },
      {
        isNewProject: true,
        projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
      },
    ].forEach((data) => {
      it('startCreateEstimateJob() should dispatch a startCreateEstimateJob() action with transactionId, the estimate id, isNewProject and projectInfo', () => {
        const storeMock = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(HcuiEstimatesFacade);
        const templateEstimateId = '112';
        const transactionId = 'transactionId';
        const customerForest = 'customerForest';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };

        subject.startCreateEstimateJob({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId,
          customerForest
        });

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          HcuiEstimateActions.startCreateEstimateJob(
            {
              estimateToCreate: {
                transactionId: transactionId,
                estimateViewModel: estimate,
                generateNewProject: data.isNewProject,
                projectInfo: data.projectInfo,
                templateEstimateId,
                customerForest
              }
            })
        );
      });
    });


    [true, false].forEach((value) =>
      it('setIsOnManageEstimate() should dispatch a setIsOnManageEstimate action', () => {
        const dispatchSpy = spyOn(store, 'dispatch').and.callFake(() => { });

        hcuiEstimatesFacade.setIsOnManageEstimate(value);

        expect(dispatchSpy).toHaveBeenCalledWith(
          HcuiEstimateActions.setIsOnManageEstimate({ isOnManageEstimate: value })
        );
      })
    );

    it('startCreateEstimateJob() should dispatch a startCreateEstimateJob action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      const estimateToCreate = {
        transactionId: "1",
        estimateViewModel: {} as Estimate,
        generateNewProject: false,
        projectInfo: undefined,
        templateEstimateId: "estimateId",
        customerForest: "customerForest"
      }

      hcuiEstimatesFacade.startCreateEstimateJob(estimateToCreate);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.startCreateEstimateJob({ estimateToCreate: estimateToCreate })
      );
    });
  });
});
