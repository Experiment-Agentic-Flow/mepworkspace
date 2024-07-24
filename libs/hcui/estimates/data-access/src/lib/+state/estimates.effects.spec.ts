import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrConnected, signalrHubUnstarted, signalrReconnected } from 'ngrx-signalr-core';
import { EMPTY, of, throwError } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects, ngrxSignalr } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('HcuiEstimatesEffects', () => {
  let actions$;
  let projectsFacade: ProjectsFacade;
  let projectsApi: ProjectsApi;
  let estimatesFacade: HcuiEstimatesFacade;
  let wbsFacade: WbsFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  const copyJobOrchestratorConfigStub = {
    hubName: 'createEstimateHub',
    url: 'http://copyJobOrchestrator.service',
  };

  beforeEach(() => {
    const initialState = {
      estimates: {
        loadedEstimates: [<any>{ id: 'id112', status: 'Pending' }],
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

    projectsFacade = MockService(ProjectsFacade, {
      allUserProjects$: of(),
    });

    projectsApi = MockService(ProjectsApi);

    estimatesFacade = MockService(HcuiEstimatesFacade, {
      estimateToCreate$: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    wbsFacade = MockService(WbsFacade, {
      customerForestId$: EMPTY,
    });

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
        { provide: ToastService, useFactory: () => MockService(ToastService, { success() {}, error() {} }) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: WbsFacade, useFactory: () => wbsFacade },

        { provide: COPYJOB_SAGA_HUB_HOST_URI_BASE, useFactory: () => copyJobOrchestratorConfigStub },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    spyOn(console, 'error');
  });

  it('should be created', () => {
    const effects = TestBed.inject(HcuiEstimatesEffects);
    expect(effects).toBeTruthy();
  });

  describe('createEstimateHub$', () => {
    it('should create estimate hub', () => {
      const userId = 'userId';
      const transactionId = 'transactionId';
      estimatesFacade.estimateToCreate$ = of({
        transactionId: transactionId,
      });
      mepAuthenticateFacade.userId$ = of(userId);

      spyOn(ngrxSignalr, 'createSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-createSignalRHub',
          hub: _hub,
        };
      }) as any);

      const expectedHub = {
        url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: copyJobOrchestratorConfigStub.hubName,
        automaticReconnect: true,
      };

      actions$ = hot('a|', {
        a: HcuiEstimateActions.startCreateEstimateJob({ estimateToCreate: undefined }),
      });

      const subject = TestBed.inject(HcuiEstimatesEffects);

      expect(subject.createEstimateHub$).toBeObservable(
        hot('a|', {
          a: { type: 'fake-createSignalRHub', hub: expectedHub },
        })
      );
    });
  });


    describe('createEstimateJob$', () => {
      [signalrConnected, signalrReconnected].forEach((connection) => {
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
          } as any;
          estimatesFacade.estimateToCreate$ = of({
            transactionId: transactionId,
            estimateViewModel: estimate,
            generateNewProject: data.isNewProject,
            projectInfo: data.projectInfo,
            templateEstimateId: estimateId,
          });
          mepAuthenticateFacade.userId$ = of(data.userId);
          wbsFacade.customerForestId$ = of(data.customerForestId);

          const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(of({}));

          actions$ = hot('-a', {
            a: connection({
              hubName: 'createEstimateHub',
              url: `${copyJobOrchestratorConfigStub.url}?userId=${data.userId}&transactionId=${transactionId}`,
            } as any),
          });
          const subject = TestBed.inject(HcuiEstimatesEffects);

          expect(subject.createEstimateJob$).toBeObservable(cold(''));
          expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
          expect(serviceSpy).toHaveBeenCalledOnceWith(
            transactionId,
            estimate,
            data.isNewProject,
            data.projectInfo,
            estimateId,
            data.customerForestId
          );
          localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
        });
      });

      it('should call estimate data service with no projectInfo and return EMPTY if the create is successfully', () => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const estimateId = '112';
        const userId = 'userId';
        const costumerForestId = 'customerForestId';
        const transactionId = 'transactionId';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: estimateId,
        });
        mepAuthenticateFacade.userId$ = of(userId);
        wbsFacade.customerForestId$ = of(costumerForestId);

        const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(of(<any>{}));

        actions$ = hot('-a', {
          a: connection({
            hubName: 'createEstimateHub',
            url: `${copyJobOrchestratorConfigStub.url}?userId=userId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateJob$).toBeObservable(cold(''));
        expect(serviceSpy).toHaveBeenCalledOnceWith(
          transactionId,
          estimate,
          false,
          undefined,
          estimateId,
          costumerForestId
        );
      });

      it('should call estimate data service and return createEstimateFailed in case of an error', () => {
        const serviceStub = TestBed.inject(EstimateDataService);
        const errorMessage = <any>{ message: 'Server error' };
        const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(throwError(errorMessage.message));
        const estimateId = '112';
        const userId = 'userId';
        const transactionId = 'transactionId';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };
        estimatesFacade.estimateToCreate$ = of({
          transactionId: transactionId,
          estimateViewModel: estimate,
          generateNewProject: false,
          projectInfo: undefined,
          templateEstimateId: estimateId,
        });
        mepAuthenticateFacade.userId$ = of(userId);
        wbsFacade.customerForestId$ = of('customerForestId');

        actions$ = hot('a|', {
          a: connection({
            hubName: copyJobOrchestratorConfigStub.hubName,
            url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionid=${transactionId}`,
          } as any),
        });

        const subject = TestBed.inject(HcuiEstimatesEffects);

        expect(subject.createEstimateJob$).toBeObservable(
          hot('a|', {
            a: HcuiEstimateActions.createEstimateJobFailed({
              createEstimateInformation: { success: false, errorMessage: errorMessage.message },
            }),
          })
        );
        expect(serviceSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('listenToCreateEstimateJobEvents$', () => {
    it('should start hub and handle "CreateEstimateCompleted" event', () => {
      const estimate = <Estimate>{
        id: 'estimate-1',
      };
      const createResult = { success: true, estimate: estimate };
      const hub = {
        on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
          if (eventName === 'CreateEstimateCompleted') {
            return of(createResult);
          } else {
            return EMPTY;
          }
        }),
      };
      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateJobEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateJobSuccess({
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
      const hub = {
        on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
          if (eventName === 'CreateEstimateFailed') {
            return of(createResult);
          } else {
            return EMPTY;
          }
        }),
      };

      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateJobEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateJobFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  describe('createEstimateDone$', () => {
    it('should stop the signalr hub and clear the estimateToCreate on createEstimateJobSuccess', () => {
      const estimate = <Estimate>{
        id: 'estimate-1',
      };
      const createResult = { success: true, estimate: estimate };
      const userId = 'userId';
      const transactionId = 'transactionId';

      estimatesFacade.estimateToCreate$ = of({
        transactionId: transactionId,
      });

      mepAuthenticateFacade.userId$ = of(userId);

      spyOn(ngrxSignalr, 'stopSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-stopSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('-a', {
        a: HcuiEstimateActions.createEstimateJobSuccess({
          createEstimateInformation: { success: true, estimate: createResult.estimate },
        }),
      });

      const expectedHub = {
        url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: copyJobOrchestratorConfigStub.hubName,
        automaticReconnect: true,
      };

      const subject = TestBed.inject(HcuiEstimatesEffects);

      expect(subject.createEstimateJobDone$).toBeObservable(
        cold('-(ab)', {
          a: { type: 'fake-stopSignalRHub', hub: expectedHub },
          b: HcuiEstimateActions.clearEstimateToCreate(),
        })
      );
    });

    it('should stop the signalr hub and clear the estimateToCreate on createEstimateJobFailed and show toaster', () => {
      const errorMessage = <any>{ message: 'Create estimate failed' };
      const userId = 'userId';
      const transactionId = 'transactionId';
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(errorMessage.message);

      estimatesFacade.estimateToCreate$ = of({
        transactionId: transactionId,
      });
      mepAuthenticateFacade.userId$ = of(userId);

      spyOn(ngrxSignalr, 'stopSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-stopSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('-a', {
        a: HcuiEstimateActions.createEstimateJobFailed({
          createEstimateInformation: { success: false, errorMessage: errorMessage.message },
        }),
      });

      const expectedHub = {
        url: `${copyJobOrchestratorConfigStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: copyJobOrchestratorConfigStub.hubName,
        automaticReconnect: true,
      };

      const subject = TestBed.inject(HcuiEstimatesEffects);

      expect(subject.createEstimateJobDone$).toBeObservable(
        cold('-(ab)', {
          a: { type: 'fake-stopSignalRHub', hub: expectedHub },
          b: HcuiEstimateActions.clearEstimateToCreate(),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Create estimate failed');
    });
  });

  describe('deleteAllEstimatesForProject$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return the project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      subject.deleteAllEstimatesForProject$.subscribe();

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_123' }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
