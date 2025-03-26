import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';
import {
  COPYJOB_SAGA_HUB_HOST_URI_BASE,
  ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE,
} from '@hcworkspace/shared/estimating/estimates/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrConnected, signalrError, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, of, throwError } from 'rxjs';
import { EstimateDataService as HcuiEstimateDataService } from '../services/estimate-data.service';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects, ngrxSignalr } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { EstimateToCreate } from '@hcworkspace/hcui/estimates/model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { Guid } from 'guid-typescript';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';

describe('HcuiEstimatesEffects', () => {
  let actions$;
  let projectsFacade: ProjectsFacade;
  let projectsApi: ProjectsApi;
  let estimatesFacade: HcuiEstimatesFacade;
  let authenticateApi: AuthenticateApi;
  let featureFlagsApi: FeatureFlagsApi;
  let hcuiEstimateDataService: { isValidMcaaToken: jest.Mock };
  let toastService: ToastService;
  let projectApi: ProjectsApi;
  let applicationSettingsApi: ApplicationSettingsApi;

  const copyJobOrchestratorConfigStub = {
    hubName: 'createEstimateHub',
    url: 'http://copyJobOrchestrator.service',
  };

  const estimateDataConfigStub = {
    hubName: 'createEstimateHub',
    url: 'http://estimateData.service',
  };

  beforeEach(() => {
    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    const initialState = {
      estimates: {
        loadedEstimates: [{ id: 'id112', status: 'Pending' }],
      },
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    estimatesFacade = MockService(HcuiEstimatesFacade, {
      estimateToCreate$: EMPTY,
      selectedEstimate$: of(null),
      setEstimateToCreateForCopy: jest.fn(),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
    });

    projectsFacade = MockService(ProjectsFacade, {
      allUserProjects$: of(),
    });

    projectsApi = MockService(ProjectsApi);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    const appSettingsApiStub = {
      get applicationSettings$() {
        return of({ tenant: 'tenant' } as ApplicationSettings);
      },
    };

    hcuiEstimateDataService = {
      isValidMcaaToken: jest.fn(),
    };

    projectApi = MockService(ProjectsApi, {
      allProjects: signal([]),
    });

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      applicationSettings: signal({
        tenant: 'tenant',
      } as ApplicationSettings),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        HcuiEstimatesEffects,
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useValue: toastService },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        { provide: AnnotationsApi, useFactory: () => MockService(AnnotationsApi) },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: HcuiEstimateDataService, useValue: hcuiEstimateDataService },
        { provide: COPYJOB_SAGA_HUB_HOST_URI_BASE, useFactory: () => copyJobOrchestratorConfigStub },
        { provide: ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE, useFactory: () => estimateDataConfigStub },
        { provide: ApplicationSettingsApi, useFactory: () => appSettingsApiStub },
        { provide: ProjectsApi, useFactory: () => projectApi },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    jest.spyOn(console, 'error');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(HcuiEstimatesEffects);
    expect(effects).toBeTruthy();
  });

  describe('createEstimateHub$', () => {
    [
      { flagValue: true, expectedHub: estimateDataConfigStub },
      { flagValue: false, expectedHub: copyJobOrchestratorConfigStub },
    ].forEach((data) => {
      it('should create estimate hub', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(data.flagValue);
          }
        });

        const userId = 'userId';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: undefined,
          projectInfo: {},
          templateEstimateId: 'estimateId',
        });
        authenticateApi.userId$ = of(userId);

        jest.spyOn(ngrxSignalr, 'createSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
          return {
            type: 'fake-createSignalRHub',
            hub: _hub,
          };
        }) as any);

        const expectedHub = {
          url: `${data.expectedHub.url}?userId=${userId}&transactionId=${transactionId}`,
          hubName: data.expectedHub.hubName,
          automaticReconnect: true,
        };

        actions$ = hot('a|', {
          a: HcuiEstimateActions.startCreateEstimate({ estimateToCreate: undefined }),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateHub$).toBeObservable(
          hot('a|', {
            a: { type: 'fake-createSignalRHub', hub: expectedHub },
          })
        );
      });
    });
  });

  describe('createEstimateSaga$', () => {
    [
      {
        isNewProject: false,
        projectInfo: { projectId: '11' },
        userId: '123',
        customerForestId: null,
      },
      {
        isNewProject: true,
        projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
        userId: '124',
        customerForestId: 'forest1',
      },
    ].forEach((data) => {
      it('should call estimate data service and return EMPTY and set lastCreatedEstimateId on local storage if the create is successful', () => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = 'estimateId';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;

        const estimateToCreate = {
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId: estimateId,
          customerForest: data.customerForestId,
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of(data.userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateSaga').mockReturnValue(of({}));

        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        const emits = [];
        subject.createEstimateByOrchestrator$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits).toEqual([]);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(serviceSpy).toHaveBeenCalledWith(
          estimate,
          data.isNewProject,
          data.projectInfo,
          estimateId,
          data.customerForestId,
          transactionId
        );
        expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
        localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
      });

      it('should call estimate data service with no projectInfo and return EMPTY if the create is successfully', () => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = 'estimateId';
        const userId = 'userId';
        const costumerForest = 'customerForest';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;

        const estimateToCreate = {
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: 'estimateId',
          customerForest: costumerForest,
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of(userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateSaga').mockReturnValue(of({}));
        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        const emits = [];
        subject.createEstimateByOrchestrator$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits).toEqual([]);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(serviceSpy).toHaveBeenCalledWith(estimate, false, undefined, estimateId, costumerForest, transactionId);
      });

      it('should call estimate data service and return createEstimateFailed in case of an error', (done) => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const errorMessage = { message: 'Server error' };
        const serviceSpy = jest
          .spyOn(serviceStub, 'createEstimateSaga')
          .mockImplementation(() => throwError(errorMessage.message));

        const userId = 'userId';
        const estimateToCreate = {
          transactionId: 'transactionId',
          estimateViewModel: {
            id: 'estimateId',
            name: 'estimateName',
          } as Estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: 'estimateId',
          costumerForest: 'costumerForestId',
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of(userId);

        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        subject.createEstimateByOrchestrator$.subscribe((result) => {
          expect(result).toEqual(
            HcuiEstimateActions.createEstimateByOrchestratorFailed({
              createEstimateInformation: { success: false, errorMessage: errorMessage.message },
            })
          );
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          done();
        });
      });
    });
  });

  describe('createEstimateByOrchestrator$', () => {
    [
      {
        isNewProject: false,
        projectInfo: { projectId: '11' },
        userId: '123',
        customerForestId: null,
      },
      {
        isNewProject: true,
        projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' },
        userId: '124',
        customerForestId: 'forest1',
      },
    ].forEach((data) => {
      it('should call estimate data service and return EMPTY and set lastCreatedEstimateId on local storage if the create is successful', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(true);
          }
        });

        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = '112';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        const estimateToCreate = {
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId: estimateId,
          customerForest: data.customerForestId,
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of(data.userId);

        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateByOrchestrator').mockReturnValue(of({}));

        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        const emits = [];
        subject.createEstimateByOrchestrator$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits).toEqual([]);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(serviceSpy).toHaveBeenCalledWith(
          estimate,
          data.isNewProject,
          data.projectInfo,
          estimateId,
          data.customerForestId,
          transactionId
        );
        expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
        localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
      });

      it('should call estimate data service with no projectInfo and return EMPTY if the create is successfully', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(true);
          }
        });

        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = 'estimateId';
        const costumerForest = 'customerForest';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        const estimateToCreate = {
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: estimateId,
          customerForest: costumerForest,
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of('userId');

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateByOrchestrator').mockReturnValue(of({}));

        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        const emits = [];
        subject.createEstimateByOrchestrator$.subscribe((result) => {
          emits.push(result);
        });

        expect(emits).toEqual([]);
        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(serviceSpy).toHaveBeenCalledWith(estimate, false, undefined, estimateId, costumerForest, transactionId);
      });

      it('should call estimate data service and return createEstimateFailed in case of an error', (done) => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(true);
          }
        });

        const serviceStub = TestBed.inject(EstimateDataService);
        const errorMessage = { message: 'Server error' };
        const serviceSpy = jest
          .spyOn(serviceStub, 'createEstimateByOrchestrator')
          .mockImplementation(() => throwError(errorMessage.message));

        const estimateToCreate = {
          transactionId: 'transactionId',
          estimateViewModel: {
            id: 'estimateId',
            name: 'estimateName',
          } as Estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: 'estimateId',
          costumerForest: 'costumerForestId',
        } as EstimateToCreate;

        estimatesFacade.estimateToCreate$ = of(estimateToCreate);
        authenticateApi.userId$ = of('userId');

        const action = HcuiEstimateActions.createEstimateByOrchestrator();
        actions$ = of(action);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        subject.createEstimateByOrchestrator$.subscribe((result) => {
          expect(result).toEqual(
            HcuiEstimateActions.createEstimateByOrchestratorFailed({
              createEstimateInformation: { success: false, errorMessage: errorMessage.message },
            })
          );
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          done();
        });
      });
    });
  });

  describe('listenToCreateEstimateEvents$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'createEstimateHub', url: 'http://copyJobOrchestrator.service' }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);
      let result = [];
      hcuiEstimatesEffect.listenToCreateEstimateEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it('should start hub and handle "CreateEstimateCompleted" event', () => {
      const estimate = <Estimate>{
        id: 'estimate-1',
      };
      const createResult = { success: true, estimate: estimate };
      const userId = 'userId';
      const transactionId = 'transactionId';
      const hub = {
        on: jest
          .fn()
          .mockName('hub.on')
          .mockImplementation((eventName) => {
            if (eventName === 'CreateEstimateCompleted') {
              return of(createResult);
            } else {
              return EMPTY;
            }
          }) as any,
      } as ISignalRHub;
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted({
          url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
          hubName: copyJobOrchestratorConfigStub.hubName,
        }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateByOrchestratorSuccess({
            createEstimateInformation: { success: true, estimate: createResult.estimate },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub and handle "CreateEstimateFailed" event', () => {
      const errorMessage: string = 'Create estimate job failed';
      const createResult = { success: false, errorMessage: errorMessage };
      const userId = 'userId';
      const transactionId = ' transactionId';
      const hub = {
        on: jest
          .fn()
          .mockName('hub.on')
          .mockImplementation((eventName) => {
            if (eventName === 'CreateEstimateFailed') {
              return of(createResult);
            } else {
              return EMPTY;
            }
          }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted({
          url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
          hubName: copyJobOrchestratorConfigStub.hubName,
        }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateByOrchestratorFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    [
      { projectId: 'projectId1', projectName: 'projectName1', hasAccessToProject: true },
      { projectId: 'projectId2', projectName: 'projectName2', hasAccessToProject: false },
    ].forEach((testData) => {
      it('should start hub and handle "CreateEstimateWithTakeoffCompleted" event and set user access to project', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === 'mepEstimates.notInvitedToProject') {
            return 'projectName2';
          }
        });
        jest.spyOn(projectApi, 'allProjects').mockReturnValue([
          { id: 'projectId1', name: 'projectName1' },
          { id: 'projectId1', name: 'projectName2' },
        ] as ProjectResponse[]);
        const estimate = {
          id: 'estimate-1',
          hasAccessToProject: testData.hasAccessToProject,
          projectName: testData.projectName,
          projectId: testData.projectId,
        } as Estimate;
        const createResult = { success: true, estimate: estimate };
        const userId = 'userId';
        const transactionId = 'transactionId';
        const hub = {
          on: jest
            .fn()
            .mockName('hub.on')
            .mockImplementation((eventName) => {
              if (eventName === 'CreateEstimateWithTakeoffCompleted') {
                return of(createResult);
              } else {
                return EMPTY;
              }
            }) as any,
        } as ISignalRHub;

        jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
          const result = callback({ hub });
          return () => result;
        }) as any);

        jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
          return {
            type: 'fake-startSignalRHub',
            hub: _hub,
          };
        }) as any);

        actions$ = hot('a|', {
          a: signalrHubUnstarted({
            url: `${estimateDataConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
            hubName: estimateDataConfigStub.hubName,
          }),
        });

        const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

        expect(hcuiEstimatesEffect.listenToCreateEstimateEvents$).toBeObservable(
          hot('(ab|)', {
            a: HcuiEstimateActions.createEstimateWithTakeoffSuccess({
              createEstimateInformation: { success: true, estimate: createResult.estimate },
            }),
            b: { type: 'fake-startSignalRHub', hub },
          })
        );
        expect(createResult.estimate.hasAccessToProject).toEqual(testData.hasAccessToProject);
      });
    });

    it('should start hub and handle "CreateEstimateWithTakeoffFailed" event', () => {
      const errorMessage: string = 'Create estimate with takeoff failed';
      const createResult = { success: false, errorMessage: errorMessage };
      const userId = 'userId';
      const transactionId = ' transactionId';
      const hub = {
        on: jest
          .fn()
          .mockName('hub.on')
          .mockImplementation((eventName) => {
            if (eventName === 'CreateEstimateWithTakeoffFailed') {
              return of(createResult);
            } else {
              return EMPTY;
            }
          }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted({
          url: `${estimateDataConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
          hubName: estimateDataConfigStub.hubName,
        }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateWithTakeoffFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  [
    { flagValue: true, expectedHub: estimateDataConfigStub },
    { flagValue: false, expectedHub: copyJobOrchestratorConfigStub },
  ].forEach((data) => {
    it('should stop the signalr hub and dispatch clearEstimateToCreate and openEstimateOnCreateSuccess actions on createEstimateByOrchestratorSuccess', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(data.flagValue);
        }
      });

      const estimate = <Estimate>{
        id: 'estimate-1',
      };
      const createResult = { success: true, estimate: estimate };
      const userId = 'userId';
      const transactionId = 'transactionId';
      estimatesFacade.estimateToCreate$ = of({
        transactionId: transactionId,
        estimateViewModel: estimate,
        generateNewProject: undefined,
        projectInfo: {},
        templateEstimateId: 'estimateId',
        customerForest: 'customerForest',
      });
      authenticateApi.userId$ = of(userId);

      jest.spyOn(ngrxSignalr, 'stopSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-stopSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('-a', {
        a: HcuiEstimateActions.createEstimateByOrchestratorSuccess({
          createEstimateInformation: { success: true, estimate: createResult.estimate },
        }),
      });

      const expectedHub = {
        url: `${data.expectedHub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: data.expectedHub.hubName,
        automaticReconnect: true,
      };

      const subject = TestBed.inject(HcuiEstimatesEffects);

      expect(subject.createEstimateSuccess$).toBeObservable(
        cold('-(abc)', {
          a: { type: 'fake-stopSignalRHub', hub: expectedHub },
          b: HcuiEstimateActions.clearEstimateToCreate(),
          c: HcuiEstimateActions.openEstimateOnCreateSuccess(),
        })
      );
    });
  });

  describe('createEstimateFailed$', () => {
    [
      { flagValue: true, expectedHub: estimateDataConfigStub },
      { flagValue: false, expectedHub: copyJobOrchestratorConfigStub },
    ].forEach((data) => {
      it('should stop the signalr hub, clear the estimateToCreate and show a toaster on createEstimateByOrchestratorFailed', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(data.flagValue);
          }
        });

        const errorMessage = { message: 'Create estimate failed' };
        const userId = 'userId';
        const transactionId = 'transactionId';
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue(errorMessage.message);

        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: {} as EstimateViewModel,
          generateNewProject: undefined,
          projectInfo: {},
          templateEstimateId: 'estimateId',
          customerForest: 'customerForest',
        });
        authenticateApi.userId$ = of(userId);

        jest.spyOn(ngrxSignalr, 'stopSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
          return {
            type: 'fake-stopSignalRHub',
            hub: _hub,
          };
        }) as any);

        actions$ = hot('-a', {
          a: HcuiEstimateActions.createEstimateByOrchestratorFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage.message },
          }),
        });

        const expectedHub = {
          url: `${data.expectedHub.url}?userId=${userId}&transactionId=${transactionId}`,
          hubName: data.expectedHub.hubName,
          automaticReconnect: true,
        };

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateFailed$).toBeObservable(
          cold('-(ab)', {
            a: { type: 'fake-stopSignalRHub', hub: expectedHub },
            b: HcuiEstimateActions.clearEstimateToCreate(),
          })
        );
        expect(actions$).toSatisfyOnFlush(() => {
          expect(toastService.error).toHaveBeenCalledWith('Create estimate failed');
        });
      });
    });
  });

  describe('hubError$', () => {
    [
      {
        createEstimateWithTakeoff: true,
        expectedResult: HcuiEstimateActions.createEstimateWithTakeoffFailed({
          createEstimateInformation: { success: false, errorMessage: 'Create estimate failed' },
        }),
      },
      {
        createEstimateWithTakeoff: false,
        expectedResult: HcuiEstimateActions.createEstimateByOrchestratorFailed({
          createEstimateInformation: { success: false, errorMessage: 'Create estimate failed' },
        }),
      },
    ].forEach((testData) => {
      it('should return create estimate with or without takeoff on signalrError', () => {
        const estimateToCreate = {
          transactionId: 'transactionId',
          withTakeoff: testData.createEstimateWithTakeoff,
        } as EstimateToCreate;
        const errorMessage = { message: 'Create estimate failed' };
        const userId = 'userId';
        const transactionId = 'transactionId';
        estimatesFacade.estimateToCreate$ = of(estimateToCreate);

        actions$ = hot('a', {
          a: signalrError({
            hubName: copyJobOrchestratorConfigStub.hubName,
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionid=${transactionId}`,
            error: errorMessage.message,
          } as any),
        });
        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.hubError$).toBeObservable(
          cold('a', {
            a: testData.expectedResult,
          })
        );
      });
    });
  });

  describe('deleteAllEstimatesForProject$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('#', null, 'error');
      jest.spyOn(serviceStub, 'deleteAllEstimatesForProject').mockReturnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return the project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('a', { a: true });
      const serviceSpy = jest
        .spyOn(serviceStub, 'deleteAllEstimatesForProject')
        .mockReturnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      subject.deleteAllEstimatesForProject$.subscribe();

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_123' }) })
      );
      expect(actions$).toSatisfyOnFlush(() => {
        expect(serviceStub.deleteAllEstimatesForProject).toHaveBeenCalled();
      });
    });
  });

  describe('initializeCopyEstimateTakeoff$', () => {
    it('should dispatch buildEstimateToCreateForCopy when setIsOnCopyEstimateTakeoff is true and selectedEstimate is valid and token is valid', (done) => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(true);
        }
      });
      const estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      const userId = 'userId';
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });

      hcuiEstimateDataService.isValidMcaaToken.mockReturnValue(true);
      authenticateApi.userId$ = of(userId);

      const effects = TestBed.inject(HcuiEstimatesEffects);
      actions$ = of(action);

      estimatesFacade.selectedEstimate$ = of(null);
      estimatesFacade.selectedEstimate$ = of(estimate);
      effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
        expect(result).toEqual(HcuiEstimateActions.buildEstimateToCreateForCopy());
        done();
      });
      expect(hcuiEstimateDataService.isValidMcaaToken).toHaveBeenNthCalledWith(1, estimate);
    });

    it('should dispatch setIsInvalidMcaaToken with invalid flag true when setIsOnCopyEstimateTakeoff is true and selectedEstimate is valid and has invalid token', (done) => {
      const estimate: Estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });
      hcuiEstimateDataService.isValidMcaaToken.mockReturnValue(false);
      authenticateApi.userId$ = of('userId');
      estimatesFacade.estimateToCreate$ = of({ transactionId: 'transactionId' } as EstimateToCreate);

      const effects = TestBed.inject(HcuiEstimatesEffects);
      actions$ = of(action);
      estimatesFacade.selectedEstimate$ = of(estimate);

      effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
        expect(result).toEqual(HcuiEstimateActions.setIsInvalidMcaaToken({ invalid: true }));
        done();
      });
    });

    it('should dispatch copyEstimateWithTakeoffFailed action when selectedEstimate emits only null', (done) => {
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });
      authenticateApi.userId$ = of('userId');
      estimatesFacade.estimateToCreate$ = of({ transactionId: 'transactionId' } as EstimateToCreate);

      const effects = TestBed.inject(HcuiEstimatesEffects);
      actions$ = of(action);
      estimatesFacade.selectedEstimate$ = of(null);

      effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
        expect(result).toEqual(HcuiEstimateActions.copyEstimateWithTakeoffFailed());
        done();
      });
    });
  });

  describe('buildEstimateToCreateForCopy$', () => {
    it('should create estimate to create for copy and start signalr hub', (done) => {
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(true);
        }
      });
      jest.spyOn(ngrxSignalr, 'createSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-createSignalRHub',
          hub: _hub,
        };
      }) as any);

      const estimate = {
        id: 'id1',
        name: 'estimate1',
        industry: 'Electrical' as DiscriminatorIndustry,
        region: 'US' as Region,
        projectName: 'project1',
        projectId: 'projectid1',
      } as Estimate;

      const userId = 'userId';
      const transactionId = 'transactionId';
      jest.spyOn(Guid, 'create').mockReturnValue(transactionId as any);
      const customerId = 'customerId';
      jest
        .spyOn(applicationSettingsApi, 'applicationSettings')
        .mockReturnValue({ tenant: customerId } as ApplicationSettings);

      const action = HcuiEstimateActions.buildEstimateToCreateForCopy();

      authenticateApi.userId$ = of(userId);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const effects = TestBed.inject(HcuiEstimatesEffects);
      actions$ = of(action);

      const expectedHub = {
        url: `${estimateDataConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: estimateDataConfigStub.hubName,
        automaticReconnect: true,
      };

      const expectedEstimateToCreate = {
        transactionId,
        estimateViewModel: { id: estimate.id, name: estimate.name, industry: estimate.industry, region: estimate.region } as Estimate,
        projectInfo: { projectId: estimate.projectId, projectName: estimate.projectName },
        generateNewProject: false,
        customerForest: `MepWbsCustomerForest_${customerId}_${environmentType}`,
        withTakeoff: true,
      } as EstimateToCreate;

      effects.buildEstimateToCreateForCopy$.subscribe((result) => {
        expect(result).toEqual({ type: 'fake-createSignalRHub', hub: expectedHub });
        expect(estimatesFacade.setEstimateToCreateForCopy).toHaveBeenCalledWith(expectedEstimateToCreate);
        done();
      });
    });
  });

  describe('startCopyEstimateTakeoff$', () => {
    it('should ', () => {
      const estimateToCreate = { transactionId: 'transactionId' } as EstimateToCreate;
      authenticateApi.userId$ = of('userId');
      estimatesFacade.estimateToCreate$ = of(estimateToCreate);
      const estimateDataService = TestBed.inject(EstimateDataService);
      const estimateDataServiceSpy = jest.spyOn(estimateDataService, 'copyEstimate').mockReturnValue(of(void 0));

      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(true);
        }
      });

      const action = HcuiEstimateActions.startCopyEstimateTakeoff();
      actions$ = of(action);

      const subject = TestBed.inject(HcuiEstimatesEffects);
      const emits = [];
      subject.startCopyEstimateTakeoff$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits).toEqual([]);
      expect(estimateDataServiceSpy).toHaveBeenCalledWith(estimateToCreate);
    });

    it('should emit createEstimateWithTakeoffFailed action when there has been error on copy an estimate', () => {
      const estimateToCreate = { transactionId: 'transactionId' } as EstimateToCreate;
      estimatesFacade.estimateToCreate$ = of(estimateToCreate);
      const estimateDataService = TestBed.inject(EstimateDataService);
      const estimateDataServiceSpy = jest
        .spyOn(estimateDataService, 'copyEstimate')
        .mockReturnValue(throwError(() => new Error('error')));

      const action = HcuiEstimateActions.startCopyEstimateTakeoff();
      const createEstimateInformation = {
        success: false,
        errorMessage: 'Error copying estimate',
      };
      const output = HcuiEstimateActions.createEstimateWithTakeoffFailed({ createEstimateInformation });

      actions$ = of(action);

      const subject = TestBed.inject(HcuiEstimatesEffects);

      const emits = [];
      subject.startCopyEstimateTakeoff$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits).toEqual([output]);
      expect(estimateDataServiceSpy).toHaveBeenCalledWith(estimateToCreate);
    });
  });

  describe('createEstimateWithTakeoffSuccess$', () => {
    it('should dispatch signalrDisconnected, clearEstimateToCreate and copyEstimateWithTakeoffSuccess actions when createEstimateWithTakeoffSuccess is dispatched', () => {
      const userId = 'userId';
      const transactionId = 'transactionId';
      authenticateApi.userId$ = of(userId);
      estimatesFacade.estimateToCreate$ = of({ transactionId: transactionId } as EstimateToCreate);

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('Create estimate with takeoff success');
      jest.spyOn(ngrxSignalr, 'stopSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-stopSignalRHub',
          hub: _hub,
        };
      }) as any);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(true);
        }
      });

      const createEstimateInformation = { success: true, estimate: {} as Estimate, errorMessage: '' };
      const action = HcuiEstimateActions.createEstimateWithTakeoffSuccess({ createEstimateInformation });
      actions$ = of(action);

      const expectedHub = {
        url: `${estimateDataConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: estimateDataConfigStub.hubName,
        automaticReconnect: true,
      };
      const expectedEmits = [
        { type: 'fake-stopSignalRHub', hub: expectedHub },
        HcuiEstimateActions.clearEstimateToCreate(),
        HcuiEstimateActions.copyEstimateWithTakeoffSuccess(),
      ];

      const subject = TestBed.inject(HcuiEstimatesEffects);

      const emits = [];
      subject.createEstimateWithTakeoffSuccess$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits).toEqual(expectedEmits);
      expect(toastService.success).toHaveBeenCalledWith('Create estimate with takeoff success');
    });
  });

  describe('createEstimateWithTakeoffFailed$', () => {
    it('should dispatch signalrDisconnected, clearEstimateToCreate and copyEstimateWithTakeoffFailed actions when createEstimateWithTakeoffFailed is dispatched', () => {
      const userId = 'userId';
      const transactionId = 'transactionId';
      authenticateApi.userId$ = of(userId);
      estimatesFacade.estimateToCreate$ = of({ transactionId: transactionId } as EstimateToCreate);

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('Create Estimate With Takeoff failed');
      jest.spyOn(ngrxSignalr, 'stopSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-stopSignalRHub',
          hub: _hub,
        };
      }) as any);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_EstimateOrchestration') {
          return signal(true);
        }
      });

      const createEstimateInformation = {
        success: false,
        estimate: {} as Estimate,
        errorMessage: 'Create Estimate With Takeoff failed',
      };
      const action = HcuiEstimateActions.createEstimateWithTakeoffFailed({ createEstimateInformation });
      actions$ = of(action);

      const expectedHub = {
        url: `${estimateDataConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: estimateDataConfigStub.hubName,
        automaticReconnect: true,
      };
      const expectedEmits = [
        { type: 'fake-stopSignalRHub', hub: expectedHub },
        HcuiEstimateActions.clearEstimateToCreate(),
        HcuiEstimateActions.copyEstimateWithTakeoffFailed(),
      ];

      const subject = TestBed.inject(HcuiEstimatesEffects);

      const emits = [];
      subject.createEstimateWithTakeoffFailed$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits).toEqual(expectedEmits);
      expect(toastService.error).toHaveBeenCalledWith('Create Estimate With Takeoff failed');
    });
  });

  describe('onHubConnected$', () => {
    [
      {
        createEstimateWithTakeoff: true,
        expectedResult: HcuiEstimateActions.startCopyEstimateTakeoff(),
      },
      {
        createEstimateWithTakeoff: false,
        expectedResult: HcuiEstimateActions.createEstimateByOrchestrator(),
      },
    ].forEach((testData) => {
      it('should return create estimate with or without takeoff on signalrConnected', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === 'TruEst_DEV_EstimateOrchestration') {
            return signal(true);
          }
        });
        const estimateToCreate = {
          transactionId: 'transactionId',
          withTakeoff: testData.createEstimateWithTakeoff,
        } as EstimateToCreate;
        const userId = 'userId';
        const transactionId = 'transactionId';
        estimatesFacade.estimateToCreate$ = of(estimateToCreate);

        actions$ = hot('a', {
          a: signalrConnected({
            hubName: copyJobOrchestratorConfigStub.hubName,
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionid=${transactionId}`,
            error: '',
          } as any),
        });
        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.onHubConnected$).toBeObservable(
          cold('a', {
            a: testData.expectedResult,
          })
        );
      });
    });
  });
});
