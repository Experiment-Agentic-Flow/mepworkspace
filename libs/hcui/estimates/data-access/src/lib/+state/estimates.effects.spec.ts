import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateActions, EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateInfo, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, of, throwError } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects, ngrxSignalr } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Store } from '@ngrx/store';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('HcuiEstimatesEffects', () => {
  let actions$;
  let projectsFacade: ProjectsFacade;
  let projectsApi: ProjectsApi;
  let estimatesFacade: HcuiEstimatesFacade;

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
      hubName: 'DuplicateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    projectsFacade = MockService(ProjectsFacade, {
      allUserProjects$: of(),
    });

    projectsApi = MockService(ProjectsApi);

    estimatesFacade = MockService(HcuiEstimatesFacade, {
      managedEstimate$: of(),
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
        { provide: ToastService, useFactory: () => MockService(ToastService, { success() { }, error() { } }) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },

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
        userId: '123',
      },
      { isNewProject: true, projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' }, userId: '123' },
    ].forEach((data) => {
      it('should call estimate data service and return EMPTY and set lastDuplicateEstimateId on local storage if the duplicate is successfully', () => {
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
            userId: data.userId,
          }),
        });

        expect(subject.duplicateEstimate$).toBeObservable(cold(''));
        expect(localStorage.getItem('lastDuplicateEstimateId-' + data.userId)).toEqual(estimateId);
        expect(serviceSpy).toHaveBeenCalledOnceWith(estimateId, estimate, data.isNewProject, data.projectInfo);
        localStorage.removeItem('lastDuplicateEstimateId-' + data.userId);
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
          duplicateEstimateInformation: { success: true, estimate: duplicateResult.estimate },
        }),
        b: { type: 'fake-startSignalRHub', hub },
      })
    );
  });

  it('should start hub and handle "DuplicateEstimateFailed" event', () => {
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
    it('should call loadCustomerEstimatesSuccess and set projectName from userProjects list and hasAccessToProject on true if projectId exist here', () => {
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
          hasAccessToProject: true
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

    it('should call loadCustomerEstimatesSuccess and set projectName to Not Invited to Project when projectId is not in userProjects list ', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const spyTransloco = spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');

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
          id: 'test11',
          name: 'Test 1',
        },
        {
          id: 'test22',
          name: 'Test 2',
        },
      ];
      const estimatesExpected = [
        {
          id: 'a',
          name: 'estimate 1',
          projectName: 'Not Invited to Project',
          projectId: 'test1',
          estimatorName: 'test 1',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          hasAccessToProject: false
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
      expect(spyTransloco).toHaveBeenCalled();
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

  describe('getEstimateData$', () => {
    it('should call estimate data service and return estimate data for the provided estimate id', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const requestedEstimateId = '123456';
      const expectedEstimate =
        {
          id: '123456',
          name: 'estimate',
          projectName: 'project',
          projectId: 'test',
          estimatorName: 'test',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          isDeleted: false,
          estimateid: '',
          measurementSystem: MeasurementSystem.MetricScale,
          laborUnits: LaborUnits.TrimbleLabor,
          priceUpdateAvailable: false,
          datePriceUpdateAvailable: null,
          physicalDrawings: null,
          currency: null,
          mcaaLaborChosen: false,
          region: null,
          industry: null,
          contentLanguage: null,
          isModelBased: false,
          availableLaborUnits: null
        } as Estimate;

      const serviceSpy = spyOn(serviceStub, 'getEstimate').and.returnValue(of(expectedEstimate));
      actions$ = hot('a', {
        a: HcuiEstimateActions.getEstimateData({ id: requestedEstimateId }),
      });
      subject.getEstimateData$.subscribe();
      expect(subject.getEstimateData$).toBeObservable(
        hot('a', { a: HcuiEstimateActions.getEstimateDataSuccess({ estimate: expectedEstimate }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  it('should call estimate data service and return getEstimateDataFailure in case of an error', () => {
    const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
    const subject = TestBed.inject(HcuiEstimatesEffects);

    const requestedEstimateId = '123456';
    const errorMessage = { message: 'Server error' };
    const serviceSpy = spyOn(serviceStub, 'getEstimate').and.returnValue(throwError(errorMessage));

    actions$ = hot('a', {
      a: HcuiEstimateActions.getEstimateData({ id: requestedEstimateId }),
    });

    expect(subject.getEstimateData$).toBeObservable(
      hot('a', { a: HcuiEstimateActions.getEstimateDataFailure({ error: errorMessage }) })
    );
    expect(serviceSpy).toHaveBeenCalledTimes(1);
  });

  describe('manageEstimate$', () => {
    it('should call EstimateDataService and emit manageEstimateSuccess if the estimate was successfully retrieved', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const estimate = { id: 'estimate-1', projectId: 'project-id' } as HcuiEstimate;
      const serviceSpy = spyOn(serviceStub, 'getEstimate').and.returnValue(of(estimate));

      actions$ = hot('a', {
        a: HcuiEstimateActions.manageEstimate({ id: estimate.id }),
      });

      expect(subject.manageEstimate$).toBeObservable(
        hot('a', { a: HcuiEstimateActions.manageEstimateSuccess({ managedEstimate: estimate }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService, emit manageEstimateFailure and call apiErrorRaise if the estimate was not successfully retrieved', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const errorMessage = { message: 'Server error' } as ErrorEvent;
      const serviceSpy = spyOn(serviceStub, 'getEstimate').and.returnValue(throwError(errorMessage));
      const spyApiErrorRaise = spyOn(subject as any, 'apiErrorRaise');

      actions$ = hot('a', {
        a: HcuiEstimateActions.manageEstimate({ id: 'id' }),
      });

      expect(subject.manageEstimate$).toBeObservable(
        hot('a', { a: HcuiEstimateActions.manageEstimateFailure({ error: errorMessage }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(spyApiErrorRaise).toHaveBeenCalledTimes(1);
      expect(spyApiErrorRaise).toHaveBeenCalledWith(errorMessage, 'manageEstimate');
    });
  });

  describe('editEstimateFromAllEstimatesPage$', () => {
    it('should add projectName to the updated estimate, hasAccessToProject has changed and emit editEstimateFromAllEstimatesPageSuccess if project is found in allUserProjects', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editedEstimate = { id: 'estimate-id-1', name: 'name', projectId: 'project-id-1' } as Estimate;
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-1',
          name: 'project-name-1',
        },
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.managedEstimate$ = of(editedEstimate);
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(of(editedEstimate));

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('a', {
        a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });
      const expectedAction = HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'project-name-1',
          hasAccessToProject: true
        } as HcuiEstimate,
      });

      const emits = [];
      subject.editEstimateFromAllEstimatesPage$.subscribe((e) => emits.push(e));

      getTestScheduler().flush();
      expect(emits[0]).toEqual(expectedAction);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should add notInvitedToProject identifier to the updated estimate, hasAccessToProject has changed and emit editEstimateFromAllEstimatesPageSuccess if project not found in allUserProjects', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editedEstimate = { id: 'estimate-id-1', name: 'name', projectId: 'project-id-1' } as Estimate;
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');
      estimatesFacade.managedEstimate$ = of(editedEstimate);
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(of(editedEstimate));

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('a', {
        a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });
      const expectedAction = HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false
        } as HcuiEstimate,
      });

      const emits = [];
      subject.editEstimateFromAllEstimatesPage$.subscribe((e) => emits.push(e));

      getTestScheduler().flush();
      expect(emits[0]).toEqual(expectedAction);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should have undefined project name for the updated estimate, hasAccessToProject has changed and emit editEstimateFromAllEstimatesPageSuccess if the estimate has no project', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editedEstimate = { id: 'estimate-id-1', name: 'name', projectId: null } as Estimate;
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.managedEstimate$ = of(editedEstimate);
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(of(editedEstimate));
      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('a', {
        a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: null,
          } as Estimate,
        }),
      });
      const expectedAction = HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: null,
          projectName: undefined,
          hasAccessToProject: true
        } as HcuiEstimate,
      });

      const emits = [];
      subject.editEstimateFromAllEstimatesPage$.subscribe((e) => emits.push(e));

      getTestScheduler().flush();
      expect(emits[0]).toEqual(expectedAction);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit the action EstimateActions.changeLaborUnits when edit na mechanical v2 estimate success and labor units is changed and hasAccessToProject has changed', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        managedEstimate: {
          id: 'estimate-id-1',
          laborUnits: LaborUnits.TrimbleLabor,
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: <any>{ id: 'estimate-id-1', laborUnits: LaborUnits.MCAALabor } })
      );
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.managedEstimate$ = of({ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate);

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('-a', {
        a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({
          estimate: {
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          } as Estimate,
        }),
      });

      expect(subject.editEstimateFromAllEstimatesPage$).toBeObservable(
        hot('--(ab)', {
          a: HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              projectName: undefined,
              hasAccessToProject: true
            } as HcuiEstimate,
          }),
          b: EstimateActions.changeLaborUnits({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              region: 'US',
              industry: DiscriminatorIndustry.Mechanical,
              version: 2,
            } as Estimate,
            oldLaborUnits: LaborUnits.TrimbleLabor,
          }),
        })
      );
    });
    [
      {
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        version: 2,
        laborUnits: LaborUnits.TrimbleLabor,
        managedEstimateLaborUnits: LaborUnits.TrimbleLabor,
      },
      {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        version: 2,
        laborUnits: LaborUnits.TrimbleLabor,
        managedEstimateLaborUnits: LaborUnits.MCAALabor,
      },
      {
        region: 'US',
        industry: DiscriminatorIndustry.Electrical,
        version: 2,
        laborUnits: LaborUnits.TrimbleLabor,
        managedEstimateLaborUnits: LaborUnits.MCAALabor,
      },
      {
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        version: 1,
        laborUnits: LaborUnits.TrimbleLabor,
        managedEstimateLaborUnits: LaborUnits.MCAALabor,
      },
    ].forEach((testCase) => {
      it(`should emit EstimateActions.changeLaborSavingStatus when edit ${testCase.region}, ${testCase.industry}, ${testCase.version} estimate and labor units ${testCase.laborUnits} compared with ${testCase.managedEstimateLaborUnits} and hasAccessToProject has changed`, () => {
        const store = TestBed.inject(Store) as MockStore;
        store.setState({
          managedEstimate: {
            id: 'estimate-id-1',
            laborUnits: testCase.managedEstimateLaborUnits,
          },
        });
        const serviceStub = TestBed.inject(EstimateDataService);
        spyOn(serviceStub, 'updateEstimate').and.returnValue(
          cold('-b|', { b: <any>{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } })
        );
        projectsFacade.allUserProjects$ = of([
          {
            id: 'project-id-2',
            name: 'project-name-2',
          },
        ] as ProjectResponse[]);
        estimatesFacade.managedEstimate$ = of({ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate);

        const subject = TestBed.inject(HcuiEstimatesEffects);

        actions$ = hot('-a', {
          a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: testCase.laborUnits,
              region: testCase.region,
              industry: testCase.industry,
              version: testCase.version,
            } as Estimate,
          }),
        });

        expect(subject.editEstimateFromAllEstimatesPage$).toBeObservable(
          hot('--(ab)', {
            a: HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
              estimate: {
                id: 'estimate-id-1',
                laborUnits: LaborUnits.TrimbleLabor,
                projectName: undefined,
                hasAccessToProject: true
              } as HcuiEstimate,
            }),
            b: EstimateActions.changeLaborSavingStatus({ change: false }),
          })
        );
      });
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(editEstimateResponse);
      const translocoService = TestBed.inject(TranslocoService);
      const spyTransloco = spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');
      const toastService = TestBed.inject(ToastService);
      const spyToast = spyOn(toastService, 'error');

      estimatesFacade.managedEstimate$ = of({ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate);
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('-a', {
        a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.editEstimateFromAllEstimatesPage$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.editEstimateFromAllEstimatesPageFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
      expect(spyTransloco).toHaveBeenCalled();
      expect(spyToast).toHaveBeenCalled();
    });
  });
});
