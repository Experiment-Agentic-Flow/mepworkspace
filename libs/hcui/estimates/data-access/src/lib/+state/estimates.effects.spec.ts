import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateActions, EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects, ngrxSignalr } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';
import { ISignalRHub, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { CopyJobOrchestratorConfig } from '../config/copyjob-orchestrator.config';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

describe('HcuiEstimatesEffects', () => {
  let actions$;

  beforeEach(() => {
    const initialState = {
      estimates: {
        loadedEstimates: [<any>{ id: 'id112', status: 'Pending' }],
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

    const copyJobOrchestratorConfigStub = {
      copyJobSagaHubConfig: {
        url: 'test_url',
        hubName: 'duplicateEstimateTest',
      },
    } as CopyJobOrchestratorConfig;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        HcuiEstimatesEffects,
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => MockService(ToastService, { success() { }, error() { } }) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        {
          provide: HcuiEstimatesFacade,
          useFactory: () =>
            MockService(HcuiEstimatesFacade, <any>{
              setFinalPricingCheckInProgress: () => { },
              raiseApiError: () => { },
              get allEstimates$() {
                return EMPTY;
              },
            }),
        },
        { provide: CopyJobOrchestratorConfig, useFactory: () => copyJobOrchestratorConfigStub },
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

  describe('loadEstimatesByProjectId$', () => {
    it('should emit an error action when there has been error loading estimates by project id', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const loadEstimatesByProjectResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getEstimatesByProjectId').and.returnValue(loadEstimatesByProjectResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.loadEstimatesByProjectId({ projectId: 'proj_123' }) });

      expect(subject.loadEstimatesByProjectId$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesFailure({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return the estimates by project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const estimateResponse = of([
        <any>{
          id: 'estimate-1',
          region: 'UK',
          projectId: 'proj_123',
          workBreakdownTreeList: [],
        },
      ]);

      const loadEstimatesByProjectResponse = cold('a', { a: estimateResponse });
      const serviceSpy = spyOn(serviceStub, 'getEstimatesByProjectId').and.returnValue(loadEstimatesByProjectResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.loadEstimatesByProjectId({ projectId: 'proj_123' }) });

      subject.loadEstimatesByProjectId$.subscribe();

      expect(subject.loadEstimatesByProjectId$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesSuccess({ estimates: <any>estimateResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('loadEstimatesWithoutAProject$', () => {
    it('should emit an error action when there has been error checking for estimates without project id', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const checkEstimatesWithoutProjectResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'checkEstimatesWithoutAProject').and.returnValue(checkEstimatesWithoutProjectResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.checkEstimatesWithoutProject() });

      expect(subject.loadEstimatesWithoutAProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.hasEstimatesWithoutProjectError({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return if there are the estimates without project id', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const checkEstimatesWithoutProjectResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'checkEstimatesWithoutAProject').and.returnValue(
        checkEstimatesWithoutProjectResponse
      );

      actions$ = hot('-a', { a: HcuiEstimateActions.checkEstimatesWithoutProject() });

      subject.loadEstimatesWithoutAProject$.subscribe();

      expect(subject.loadEstimatesWithoutAProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.setHasEstimatesWithoutProject({ hasEstimatesWithoutProject: true }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('duplicateEstimate$', () => {
    [
      {
        isNewProject: false,
        projectInfo: { projectId: '11' },
      },
      { isNewProject: true, projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' } },
    ].forEach((data) => {
      it('should call estimate data service and return EMPTY if the duplicate is successfully', () => {
        const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
        const subject = TestBed.inject(HcuiEstimatesEffects);
        const estimateId = '112';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };
        const serviceSpy = spyOn(serviceStub, 'duplicateEstimate').and.returnValue(of(<any>{}));
        actions$ = hot('a', {
          a: HcuiEstimateActions.duplicateEstimate({
            estimateIdToCopyFrom: estimateId,
            estimate: estimate,
            isNewProject: data.isNewProject,
            projectInfo: data.projectInfo,
          }),
        });

        expect(subject.duplicateEstimate$).toBeObservable(cold(''));
        expect(serviceSpy).toHaveBeenCalledOnceWith(estimateId, estimate, data.isNewProject, data.projectInfo);
      });
    });

    it('should call estimate data service with no projectInfo and return EMPTY if the duplicate is successfully', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const estimateId = '112';
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };
      const serviceSpy = spyOn(serviceStub, 'duplicateEstimate').and.returnValue(of(<any>{}));
      actions$ = hot('a', {
        a: HcuiEstimateActions.duplicateEstimate({
          estimateIdToCopyFrom: estimateId,
          estimate: estimate,
          isNewProject: false,
        }),
      });

      expect(subject.duplicateEstimate$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledOnceWith(estimateId, estimate, false, undefined);
    });

    it('should call estimate data service and return duplicateEstimateFailed in case of an error', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const errorMessage = <any>{ message: 'Server error' };
      const serviceSpy = spyOn(serviceStub, 'duplicateEstimate').and.returnValue(throwError(errorMessage));
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };

      actions$ = hot('a', {
        a: HcuiEstimateActions.duplicateEstimate({
          estimateIdToCopyFrom: '112',
          estimate: estimate,
          isNewProject: false,
        }),
      });

      expect(subject.duplicateEstimate$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.duplicateEstimateFailed({
            duplicateEstimateInformation: { success: false, errorMessage: errorMessage },
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('should start hub and handle "DuplicateEstimateCompleted" event', () => {
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.copyJobSagaHubConfig = {
      hubName: 'DuplicateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    const estimate: Estimate = <any>{
      id: 'estimate-1',
    };
    const duplicateResult = { success: true, estimate: estimate };
    const hub = {
      on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
        if (eventName === 'DuplicateEstimateCompleted') {
          return of(duplicateResult);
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
      a: signalrHubUnstarted({ hubName: 'DuplicateHub', url: 'http://copyJobOrchestrator.service' }),
    });

    const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

    expect(hcuiEstimatesEffect.listenToDuplicateEvents$).toBeObservable(
      hot('(ab|)', {
        a: HcuiEstimateActions.duplicateEstimateSuccess({
          isNewProject: undefined,
          duplicateEstimateInformation: { success: true, estimate: duplicateResult.estimate },
        }),
        b: { type: 'fake-startSignalRHub', hub },
      })
    );
  });

  it('should start hub and handle "DuplicateEstimateFailed" event', () => {
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.copyJobSagaHubConfig = {
      hubName: 'DuplicateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    const errorMessage: string = 'duplicate estimate failed';
    const duplicateResult = { success: true, errorMessage: errorMessage };
    const hub = {
      on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
        if (eventName === 'DuplicateEstimateFailed') {
          return of(duplicateResult);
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
      a: signalrHubUnstarted({ hubName: 'DuplicateHub', url: 'http://copyJobOrchestrator.service' }),
    });

    const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

    expect(hcuiEstimatesEffect.listenToDuplicateEvents$).toBeObservable(
      hot('(ab|)', {
        a: HcuiEstimateActions.duplicateEstimateFailed({
          duplicateEstimateInformation: { success: true, errorMessage: errorMessage },
        }),
        b: { type: 'fake-startSignalRHub', hub },
      })
    );
  });

  it('should filter the hub', () => {
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.copyJobSagaHubConfig = {
      hubName: 'DuplicateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    spyOn(ngrxSignalr, 'switchMapHubToAction').and.callThrough();
    spyOn(ngrxSignalr, 'startSignalRHub').and.callThrough();

    actions$ = hot('a|', {
      a: signalrHubUnstarted({ hubName: 'DuplicateHub', url: 'http://copyJobOrchestrator.service' }),
    });

    const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);
    let result = [];
    hcuiEstimatesEffect.listenToDuplicateEvents$.subscribe((e) => result.push(e));
    expect(result[0]).toBeUndefined();
  });

  it('should return copyjobOrchestratorDisconnected on signalrDisconnected', () => {
    actions$ = hot('a|', {
      a: signalrDisconnected({ hubName: 'DuplicateHub', url: 'http://copyJobOrchestrator.service' }),
    });
    const copyJobOrchestratorConfig: CopyJobOrchestratorConfig = TestBed.inject(CopyJobOrchestratorConfig);
    copyJobOrchestratorConfig.copyJobSagaHubConfig = {
      hubName: 'DuplicateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

    expect(hcuiEstimatesEffect.hubDisconnected$).toBeObservable(
      hot('b|', {
        b: HcuiEstimateActions.copyjobOrchestratorDisconnected(),
      })
    );
  });

  it('should show the toaster on duplicateEstimateFailed', () => {
    const message = 'Duplicate estimate failed';
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').withArgs('mepEstimates.estimates.saveEstimateError').and.returnValue(message);

    const toastServiceStub = TestBed.inject(ToastService);
    const errorSpy = spyOn(toastServiceStub, 'error');

    actions$ = hot('a', {
      a: HcuiEstimateActions.duplicateEstimateFailed({ duplicateEstimateInformation: { success: false } }),
    });

    const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

    expect(hcuiEstimatesEffect.duplicateEstimateFailed$).toBeObservable(actions$);
    expect(errorSpy).toHaveBeenCalledWith(message);
  });

  describe('loadCustomerEstimates$', () => {
    it('should call estimate data service and return allEstimates if loadCustomerEstimates is successfully', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const estimates = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'project 1',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];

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

      const estimatesExpected = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'Test 1',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const serviceSpy = spyOn(serviceStub, 'loadCustomerEstimates').and.returnValue(of(estimates));
      actions$ = hot('a', {
        a: HcuiEstimateActions.loadCustomerEstimates({ userProjects: allUserProjects }),
      });
      subject.loadCustomerEstimates$.subscribe();
      expect(subject.loadCustomerEstimates$).toBeObservable(
        hot('a', { a: HcuiEstimateActions.loadCustomerEstimatesSuccess({ allEstimates: estimatesExpected }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call estimate data service and return loadCustomerEstimatesFailed in case of an error', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const errorMessage = { message: 'Server error' } as any;
      const serviceSpy = spyOn(serviceStub, 'loadCustomerEstimates').and.returnValue(throwError(errorMessage));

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

      actions$ = hot('a', {
        a: HcuiEstimateActions.loadCustomerEstimates({ userProjects: allUserProjects }),
      });

      expect(subject.loadCustomerEstimates$).toBeObservable(
        hot('a', { a: HcuiEstimateActions.loadCustomerEstimatesFailed({ errorMessage: errorMessage }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
  describe('updateProjectName', () => {
    it('should set Project without access into projectName when projectId is not in the second list', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const spyTransloco= spyOn(translocoService, 'translate').withArgs('mepEstimates.projectWithoutAccess').and.returnValue('Project without access');

      const subject = TestBed.inject(HcuiEstimatesEffects);
      const allUserProjects = [
        {
          id: 'test4',
          name: 'Test 4',
        },
        {
          id: 'test5',
          name: 'Test 5',
        },
      ];

      const estimates = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: '',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const estimatesExpected = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'Project without access',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const result = subject.updateProjectNameForEstimates(estimates, allUserProjects);
      expect(result).toEqual(estimatesExpected);
      expect(spyTransloco).toHaveBeenCalled();
    })

    it('should copy name into projectName when projectId is in the second list', () => {
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const allUserProjects = [
        {
          id: 'test1',
          name: 'Test1',
        },
        {
          id: 'test2',
          name: 'Test2',
        },
      ];

      const estimates = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'project 1',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const estimatesExpected = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'Test1',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const result = subject.updateProjectNameForEstimates(estimates, allUserProjects);
      expect(result).toEqual(estimatesExpected);
    })
  });

});
