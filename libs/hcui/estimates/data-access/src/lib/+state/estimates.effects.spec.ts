import { HttpClientTestingModule } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE, ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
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
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

describe('HcuiEstimatesEffects', () => {
  let actions$;
  let projectsFacade: ProjectsFacade;
  let projectsApi: ProjectsApi;
  let estimatesFacade: HcuiEstimatesFacade;
  let authenticateApi: AuthenticateApi;
  let featureFlagsApi: FeatureFlagsApi;
  let hcuiEstimateDataService: { isValidMcaaToken: jest.Mock };;

  const copyJobOrchestratorConfigStub = {
    hubName: 'createEstimateHub',
    url: 'http://copyJobOrchestrator.service',
  };

  const estimateDataConfigStub = {
    hubName: 'createEstimateHub',
    url: 'http://estimateData.service',
  };

  beforeEach(() => {
    const initialState = {
      estimates: {
        loadedEstimates: [{ id: 'id112', status: 'Pending' }],
      },
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() { },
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
        return of({ tenant: "tenant" } as ApplicationSettings);
      },
    };


    hcuiEstimateDataService = {
      isValidMcaaToken: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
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
        { provide: ToastService, useFactory: () => MockService(ToastService, { success() { }, error() { } }) },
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
        const estimateId = '112';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId: estimateId,
          customerForest: data.customerForestId,
        });
        authenticateApi.userId$ = of(data.userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateSaga').mockReturnValue(of({}));

        actions$ = hot('a', {
          a: signalrConnected({
            hubName: 'createEstimateHub',
            url: `${copyJobOrchestratorConfigStub.url}?userId=${data.userId}&transactionId=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(cold(''));
        expect(actions$).toSatisfyOnFlush(() => {
          expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          expect(serviceSpy).toHaveBeenCalledWith(
            estimate,
            data.isNewProject,
            data.projectInfo,
            estimateId,
            data.customerForestId,
            transactionId
          );
          localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
        });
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
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: 'estimateId',
          customerForest: costumerForest,
        });
        authenticateApi.userId$ = of(userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateSaga').mockReturnValue(of({}));

        actions$ = hot('-a', {
          a: signalrConnected({
            hubName: 'createEstimateHub',
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(cold(''));
        expect(actions$).toSatisfyOnFlush(() => {
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          expect(serviceSpy).toHaveBeenCalledWith(
            estimate,
            false,
            undefined,
            estimateId,
            costumerForest,
            transactionId
          );
        });
      });

      it('should call estimate data service and return createEstimateFailed in case of an error', () => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const errorMessage = { message: 'Server error' };
        const serviceSpy = jest
          .spyOn(serviceStub, 'createEstimateSaga')
          .mockImplementation(() => throwError(errorMessage.message));
        const estimateId = '112';
        const userId = 'userId';
        const costumerForestId = 'customerForestId';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: estimateId,
          costumerForest: costumerForestId,
        });
        authenticateApi.userId$ = of(userId);

        actions$ = hot('a|', {
          a: signalrConnected({
            hubName: copyJobOrchestratorConfigStub.hubName,
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionid=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(
          hot('a|', {
            a: HcuiEstimateActions.createEstimateByOrchestratorFailed({
              createEstimateInformation: { success: false, errorMessage: errorMessage.message },
            }),
          })
        );
        expect(actions$).toSatisfyOnFlush(() => {
          expect(serviceSpy).toHaveBeenCalledTimes(1);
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
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = '112';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: data.isNewProject,
          projectInfo: data.projectInfo,
          templateEstimateId: estimateId,
          customerForest: data.customerForestId,
        });
        authenticateApi.userId$ = of(data.userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateByOrchestrator').mockReturnValue(of({}));

        actions$ = hot('a', {
          a: signalrConnected({
            hubName: 'createEstimateHub',
            url: `${copyJobOrchestratorConfigStub.url}?userId=${data.userId}&transactionId=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(cold(''));
        expect(actions$).toSatisfyOnFlush(() => {
          expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          expect(serviceSpy).toHaveBeenCalledWith(
            estimate,
            data.isNewProject,
            data.projectInfo,
            estimateId,
            data.customerForestId,
            transactionId
          );
          localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
        });
      });

      it('should call estimate data service with no projectInfo and return EMPTY if the create is successfully', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = 'estimateId';
        const userId = 'userId';
        const costumerForest = 'customerForest';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: 'estimateId',
          customerForest: costumerForest,
        });
        authenticateApi.userId$ = of(userId);

        const serviceSpy = jest.spyOn(serviceStub, 'createEstimateByOrchestrator').mockReturnValue(of({}));

        actions$ = hot('-a', {
          a: signalrConnected({
            hubName: 'createEstimateHub',
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(cold(''));
        expect(actions$).toSatisfyOnFlush(() => {
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          expect(serviceSpy).toHaveBeenCalledWith(
            estimate,
            false,
            undefined,
            estimateId,
            costumerForest,
            transactionId
          );
        });
      });

      it('should call estimate data service and return createEstimateFailed in case of an error', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        const serviceStub = TestBed.inject(EstimateDataService);
        const errorMessage = { message: 'Server error' };
        const serviceSpy = jest
          .spyOn(serviceStub, 'createEstimateByOrchestrator')
          .mockImplementation(() => throwError(errorMessage.message));
        const estimateId = '112';
        const userId = 'userId';
        const costumerForestId = 'customerForestId';
        const transactionId = 'transactionId';
        const estimate: Estimate = {
          id: 'estimateId',
          name: 'estimateName',
        } as Estimate;
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: estimateId,
          costumerForest: costumerForestId,
        });
        authenticateApi.userId$ = of(userId);

        actions$ = hot('a|', {
          a: signalrConnected({
            hubName: copyJobOrchestratorConfigStub.hubName,
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionid=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateByOrchestrator$).toBeObservable(
          hot('a|', {
            a: HcuiEstimateActions.createEstimateByOrchestratorFailed({
              createEstimateInformation: { success: false, errorMessage: errorMessage.message },
            }),
          })
        );
        expect(actions$).toSatisfyOnFlush(() => {
          expect(serviceSpy).toHaveBeenCalledTimes(1);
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
        const toastService = TestBed.inject(ToastService);
        jest.spyOn(toastService, 'error');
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
    it('should return createEstimateByOrchestratorFailed on signalrError', () => {
      const errorMessage = { message: 'Create estimate failed' };
      const userId = 'userId';
      const transactionId = 'transactionId';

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
          a: HcuiEstimateActions.createEstimateByOrchestratorFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage.message },
          }),
        })
      );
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
    it('should dispatch startCopyEstimateTakeoff when setIsOnCopyEstimateTakeoff is true and selectedEstimate is valid and token is valid', () => {
      const estimate: Estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });
      hcuiEstimateDataService.isValidMcaaToken.mockReturnValue(true);

      const effects = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(action);

      estimatesFacade.selectedEstimate$ = of(null);
      estimatesFacade.selectedEstimate$ = of(estimate);

      expect(actions$).toSatisfyOnFlush(() => {
        effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
          expect(result).toEqual(HcuiEstimateActions.startCopyEstimateTakeoff());
        });
      });

    });

    it('should dispatch setIsInvalidMcaaToken with invalid flag true when setIsOnCopyEstimateTakeoff is true and selectedEstimate is valid and has invalid token', () => {
      const estimate: Estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });
      hcuiEstimateDataService.isValidMcaaToken.mockReturnValue(false);

      const effects = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(action);

      estimatesFacade.selectedEstimate$ = of(null);
      estimatesFacade.selectedEstimate$ = of(estimate);

      expect(actions$).toSatisfyOnFlush(() => {
        effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
          expect(result).toEqual(HcuiEstimateActions.setIsInvalidMcaaToken({ invalid: true }));
        });
      });
    });

    it('should not dispatch any action when setIsOnCopyEstimateTakeoff is false', () => {
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: false });

      const effects = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(action);

      expect(actions$).toSatisfyOnFlush(() => {
        effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
          expect(result).toBeNull();
        });
      });
    });

    it('should dispatch copyEstimateTakeoffFailed action when selectedEstimate emits only null', () => {
      const action = HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff: true });

      const effects = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(action);

      estimatesFacade.selectedEstimate$ = of(null);

      expect(actions$).toSatisfyOnFlush(() => {
        effects.initializeCopyEstimateTakeoff$.subscribe((result) => {
          expect(result).toEqual(HcuiEstimateActions.copyEstimateTakeoffFailed());
        });
      });
    });
  });

  describe('startCopyEstimateTakeoff$', () => {
    it('should show success toaster and called copyEstimate from EstimateDataService and return startCopyEstimateTakeoffSuccess', () => {
      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = jest.spyOn(toastService, 'success');
      const estimateDataService = TestBed.inject(EstimateDataService);
      const estimateDataServiceSpy = jest
        .spyOn(estimateDataService, 'copyEstimate')
        .mockReturnValue(of({ id: 'estimate-id' } as Estimate));

      const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of({ tenant: "tenantTest" } as ApplicationSettings));
      const estimate: Estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      estimatesFacade.selectedEstimate$ = of(estimate);

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(HcuiEstimateActions.startCopyEstimateTakeoff());

      expect(actions$).toSatisfyOnFlush(() => {
        subject.startCopyEstimateTakeoff$.subscribe((result) => {
          expect(toastServiceSpy).toHaveBeenCalledWith('mepEstimates.estimates.copyEstimateSuccess');
          expect(result).toEqual(HcuiEstimateActions.copyEstimateTakeoffSuccess({ estimate: { id: 'estimate-id' } as Estimate }));
          const customerForestId = `MepWbsCustomerForest_tenantTest_test`;

          expect(estimateDataServiceSpy).toHaveBeenCalledWith(1, customerForestId);
        });
      });
    });

    it('should emit copyEstimateTakeoffFailed action when there has been error on copy an estimate', () => {
      const estimateDataService = TestBed.inject(EstimateDataService);
      jest
        .spyOn(estimateDataService, 'copyEstimate')
        .mockReturnValue(throwError('Error copying estimate'));

      const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of({ tenant: "tenantTest" } as ApplicationSettings));
      const estimate: Estimate = { id: '1', name: 'Test Estimate' } as Estimate;
      estimatesFacade.selectedEstimate$ = of(estimate);

      const effect = TestBed.inject(HcuiEstimatesEffects);

      actions$ = of(HcuiEstimateActions.startCopyEstimateTakeoff());

      expect(actions$).toSatisfyOnFlush(() => {
        effect.startCopyEstimateTakeoff$.subscribe((result) => {
          expect(result).toEqual(HcuiEstimateActions.copyEstimateTakeoffFailed());
        });
      });
    });
  });
});
