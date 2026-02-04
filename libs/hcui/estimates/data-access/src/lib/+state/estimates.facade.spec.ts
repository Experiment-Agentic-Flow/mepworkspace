import { TestBed } from '@angular/core/testing';
import { DuplicateOptions, HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Estimate, EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { EstimatesPartialState } from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('HcuiEstimatesFacade', () => {
  let store: MockStore;
  let hcuiEstimatesFacade: HcuiEstimatesFacade;
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(null);
    TestBed.configureTestingModule({
      imports: [],
      providers: [HcuiEstimatesFacade, provideMockStore({}), provideMockActions(() => actions$)],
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

  describe('isOnManageEstimate', () => {
    [true, false].forEach((value) =>
      it('observable isOnManageEstimate$ should return isOnManageEstimate from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getIsOnManageEstimate, value);
        const emits = [];

        hcuiEstimatesFacade.isOnManageEstimate$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits[0]).toEqual(value);
      })
    );

    [true, false].forEach((value) =>
      it('signal isOnManageEstimate should return isOnManageEstimate from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getIsOnManageEstimate, value);

        expect(hcuiEstimatesFacade.isOnManageEstimate()).toEqual(value);
      })
    );
  });

  describe('estimateToCreate$', () => {
    it('should provide the estimate to create from state', () => {
      const estimateToCreate = {
        transactionId: 'transactionId',
        estimateViewModel: {} as EstimateViewModel,
        generateNewProject: undefined,
        projectInfo: {},
        templateEstimateId: 'estimateId',
      };
      store.overrideSelector(hcuiEstimatesQuery.getEstimateToCreate, estimateToCreate);

      const emits = [];
      hcuiEstimatesFacade.estimateToCreate$.subscribe((estimate) => {
        emits.push(estimate);
      });

      expect(emits[0]).toEqual(estimateToCreate);
    });
  });

  describe('isOnCopyEstimateWithTakeoff', () => {
    [true, false].forEach((value) =>
      it('should return isOnCopyEstimateWithTakeoff from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getIsOnCopyEstimateWithTakeoff, value);

        expect(hcuiEstimatesFacade.isOnCopyEstimateWithTakeoff()).toEqual(value);
      })
    );
  });

  describe('isInvalidMcaaToken', () => {
    [true, false].forEach((value) =>
      it('should return isInvalidMcaaToken from state', () => {
        store.overrideSelector(hcuiEstimatesQuery.getIsInvalidMcaaToken, value);

        expect(hcuiEstimatesFacade.isInvalidMcaaToken()).toEqual(value);
      })
    );
  });

  describe('setIsOnManageEstimate', () => {
    [true, false].forEach((value) =>
      it('should dispatch a setIsOnManageEstimate action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch').mockImplementation();

        hcuiEstimatesFacade.setIsOnManageEstimate(value);

        expect(dispatchSpy).toHaveBeenCalledWith(
          HcuiEstimateActions.setIsOnManageEstimate({ isOnManageEstimate: value })
        );
      })
    );
  });

  describe('setIsOnCopyEstimateWithTakeoff', () => {
    [true, false].forEach((value) =>
      it('should dispatch a setIsOnCopyEstimateWithTakeoff action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch').mockImplementation();
        const duplicateOptions = {
          copyCloseout: true,
          copyDrawings: true,
          copyEstimateLineItems: false,
          copyEstimateWbs: false,
        } as DuplicateOptions;
        hcuiEstimatesFacade.setIsOnCopyEstimateWithTakeoff(value, 'estinameName', duplicateOptions);

        expect(dispatchSpy).toHaveBeenCalledWith(
          HcuiEstimateActions.setIsOnCopyEstimateWithTakeoff({
            isOnCopyEstimateWithTakeoff: value,
            estimateName: 'estinameName',
            duplicateOptions: duplicateOptions,
          })
        );
      })
    );
  });

  describe('setIsInvalidMcaaToken', () => {
    [true, false].forEach((value) =>
      it('should dispatch a setIsInvalidMcaaToken action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch').mockImplementation();

        hcuiEstimatesFacade.setIsInvalidMcaaToken(value);

        expect(dispatchSpy).toHaveBeenCalledWith(HcuiEstimateActions.setIsInvalidMcaaToken({ invalid: value }));
      })
    );
  });

  describe('startCreateEstimate', () => {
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
      it('startCreateEstimate() should dispatch a startCreateEstimate() action with transactionId, the estimate id, isNewProject and projectInfo', () => {
        const storeMock = TestBed.inject(Store) as MockStore<EstimatesPartialState>;
        jest.spyOn(storeMock, 'dispatch');
        const subject = TestBed.inject(HcuiEstimatesFacade);
        const templateEstimateId = '112';
        const transactionId = 'transactionId';
        const customerForest = 'customerForest';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;

        subject.startCreateEstimate({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId,
          customerForest,
        });

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          HcuiEstimateActions.startCreateEstimate({
            estimateToCreate: {
              transactionId: transactionId,
              estimateViewModel: estimate,
              generateNewProject: data.isNewProject,
              projectInfo: data.projectInfo,
              templateEstimateId,
              customerForest,
            },
          })
        );
      });
    });

    it('startCreateEstimate() should dispatch a startCreateEstimate action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const estimateToCreate = {
        transactionId: '1',
        estimateViewModel: {} as Estimate,
        generateNewProject: false,
        projectInfo: undefined,
        templateEstimateId: 'estimateId',
        customerForest: 'customerForest',
      };

      hcuiEstimatesFacade.startCreateEstimate(estimateToCreate);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.startCreateEstimate({ estimateToCreate: estimateToCreate })
      );
    });
  });

  describe('setEstimateToCreateForCopy', () => {
    it('should dispatch a setEstimateToCreateForCopy action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const estimateToCreate = {
        transactionId: '1',
        estimateViewModel: {} as Estimate,
        generateNewProject: false,
        projectInfo: undefined,
        templateEstimateId: 'estimateId',
      };

      hcuiEstimatesFacade.setEstimateToCreateForCopy(estimateToCreate);

      expect(dispatchSpy).toHaveBeenCalledWith(
        HcuiEstimateActions.setEstimateToCreateForCopy({ estimateToCreate: estimateToCreate })
      );
    });
  });

  describe('isCopyEstimateWithTakeoffSuccess$', () => {
    it('should dispatch an action to copyEstimateWithTakeoffSuccess', () => {
      const emits = [];

      hcuiEstimatesFacade.isCopyEstimateWithTakeoffSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(
        HcuiEstimateActions.copyEstimateWithTakeoffSuccess({ createEstimateInformation: { success: true } })
      );
      expect(emits[0]).toEqual(
        HcuiEstimateActions.copyEstimateWithTakeoffSuccess({ createEstimateInformation: { success: true } })
      );
    });
  });

  describe('isValidMCAATokenSuccess$', () => {
    it('should dispatch an action to validateMCAATokenSuccess', () => {
      const emits = [];

      hcuiEstimatesFacade.isValidMCAATokenSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(HcuiEstimateActions.validateMCAATokenSuccess());

      expect(emits[0]).toEqual(HcuiEstimateActions.validateMCAATokenSuccess());
    });
  });

  describe('validateMCAAToken', () => {
    it('should dispatch a validateMCAAToken action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      hcuiEstimatesFacade.validateMCAAToken();

      expect(dispatchSpy).toHaveBeenCalledWith(HcuiEstimateActions.validateMCAAToken());
    });
  });
});
