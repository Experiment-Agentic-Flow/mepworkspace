import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateActions, EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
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
import { ISignalRHub, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, of, throwError } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects, ngrxSignalr } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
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
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const copyJobOrchestratorConfigStub = {
      hubName: 'createEstimateHub',
      url: 'http://copyJobOrchestrator.service',
    };

    projectsFacade = MockService(ProjectsFacade, {
      allUserProjects$: of(),
    });

    projectsApi = MockService(ProjectsApi);

    estimatesFacade = MockService(HcuiEstimatesFacade, {});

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

  describe('createEstimateJob$', () => {
    [
      {
        isNewProject: false,
        projectInfo: { projectId: '11' },
        userId: '123',
      },
      { isNewProject: true, projectInfo: { projectName: 'name1', trimbleConnectLicenseId: '1license' }, userId: '123' },
    ].forEach((data) => {
      it('should call estimate data service and return EMPTY and set lastCreatedEstimateId on local storage if the create is successfully', () => {
        const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
        const subject = TestBed.inject(HcuiEstimatesEffects);
        const estimateId = '112';
        const estimate: Estimate = <any>{
          id: 'estimateId',
          name: 'estimateName',
        };
        const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(of(<any>{}));
        actions$ = hot('a', {
          a: HcuiEstimateActions.createEstimateJob({
            templateEstimateId: estimateId,
            estimate: estimate,
            isNewProject: data.isNewProject,
            projectInfo: data.projectInfo,
            userId: data.userId,
          }),
        });

        expect(subject.createEstimateJob$).toBeObservable(cold(''));
        expect(localStorage.getItem('lastCreatedEstimateId-' + data.userId)).toEqual(estimateId);
        expect(serviceSpy).toHaveBeenCalledOnceWith(estimateId, estimate, data.isNewProject, data.projectInfo);
        localStorage.removeItem('lastCreatedEstimateId-' + data.userId);
      });
    });

    it('should call estimate data service with no projectInfo and return EMPTY if the create is successfully', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const estimateId = '112';
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };
      const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(of(<any>{}));
      actions$ = hot('a', {
        a: HcuiEstimateActions.createEstimateJob({
          templateEstimateId: estimateId,
          estimate: estimate,
          isNewProject: false,
        }),
      });

      expect(subject.createEstimateJob$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledOnceWith(estimateId, estimate, false, undefined);
    });

    it('should call estimate data service and return createEstimateFailed in case of an error', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const errorMessage = <any>{ message: 'Server error' };
      const serviceSpy = spyOn(serviceStub, 'createEstimateJob').and.returnValue(throwError(errorMessage));
      const estimate: Estimate = <any>{
        id: 'estimateId',
        name: 'estimateName',
      };

      actions$ = hot('a', {
        a: HcuiEstimateActions.createEstimateJob({
          templateEstimateId: '112',
          estimate: estimate,
          isNewProject: false,
        }),
      });

      expect(subject.createEstimateJob$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.createEstimateJobFailed({
            createEstimateInformation: { success: false, errorMessage: errorMessage },
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('CreateEstimateCompleted$', () => {
    it('should start hub and handle "CreateEstimateCompleted" event', () => {
      const estimate = <Estimate>{
        id: 'estimate-1',
      };
      const createResult  = { success: true, estimate: estimate };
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
        a: signalrHubUnstarted({ hubName: 'createEstimateHub', url: 'http://copyJobOrchestrator.service' }),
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
      const errorMessage: string = 'create estimate job failed';
      const createResult = { success: true, errorMessage: errorMessage };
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
        a: signalrHubUnstarted({ hubName: 'createEstimateHub', url: 'http://copyJobOrchestrator.service' }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.listenToCreateEstimateJobEvents$).toBeObservable(
        hot('(ab|)', {
          a: HcuiEstimateActions.createEstimateJobFailed({
            createEstimateInformation: { success: true, errorMessage: errorMessage },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  describe('hubDisconnected$', () => {
    it('should filter the hub', () => {
      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callThrough();
      spyOn(ngrxSignalr, 'startSignalRHub').and.callThrough();

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'createEstimateHub', url: 'http://copyJobOrchestrator.service' }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);
      let result = [];
      hcuiEstimatesEffect.listenToCreateEstimateJobEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it('should return copyjobOrchestratorDisconnected on signalrDisconnected', () => {
      actions$ = hot('a|', {
        a: signalrDisconnected({ hubName: 'createEstimateHub', url: 'http://copyJobOrchestrator.service' }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.hubDisconnected$).toBeObservable(
        hot('b|', {
          b: HcuiEstimateActions.copyjobOrchestratorDisconnected(),
        })
      );
    });
  });

  describe('createEstimateFailed$', () => {
    it('should show the toaster on createEstimateFailed', () => {
      const message = 'Create estimate failed';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.saveEstimateError')
        .and.returnValue(message);

      const toastServiceStub = TestBed.inject(ToastService);
      const errorSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', {
        a: HcuiEstimateActions.createEstimateJobFailed({ createEstimateInformation: { success: false } }),
      });

      const hcuiEstimatesEffect = TestBed.inject(HcuiEstimatesEffects);

      expect(hcuiEstimatesEffect.createEstimateJobFailed$).toBeObservable(actions$);
      expect(errorSpy).toHaveBeenCalledWith(message);
    });
  });

  describe('addProjectDetailsToEditedEstimate$', () => {
    it('should do nothing if the estimatesFacade.selectedEstimateProjectId is the same as the projectId of the estimate from EstimateActions.editEstimateSuccess', () => {
      projectsFacade.allUserProjects$ = of([] as ProjectResponse[]);
      estimatesFacade.selectedEstimateProjectId$ = of('project-id-1');

      const subject = TestBed.inject(HcuiEstimatesEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');

      actions$ = hot('a', {
        a: EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });

      expect(subject.addProjectDetailsToEditedEstimate$).toBeObservable(cold('-'));
    });

    it('should add projectName and set access to project on true if the project related to the updated estimate belongs to the user', () => {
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
      estimatesFacade.selectedEstimateProjectId$ = of('selected-project-id');

      const subject = TestBed.inject(HcuiEstimatesEffects);

      actions$ = hot('a', {
        a: EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });

      expect(subject.addProjectDetailsToEditedEstimate$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.addProjectDetailsToEditedEstimate({
            estimate: {
              id: 'estimate-id-1',
              name: 'name',
              projectId: 'project-id-1',
              projectName: 'project-name-1',
              hasAccessToProject: true,
            } as HcuiEstimate,
          }),
        })
      );
    });

    it('should add projectWithoutAccess identifier and set access to project on false if the project related to the updated estimate does not belong to the user', () => {
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.selectedEstimateProjectId$ = of('selected-project-id');
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');

      actions$ = hot('a', {
        a: EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });

      expect(subject.addProjectDetailsToEditedEstimate$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.addProjectDetailsToEditedEstimate({
            estimate: {
              id: 'estimate-id-1',
              name: 'name',
              projectId: 'project-id-1',
              projectName: 'Not Invited to Project',
              hasAccessToProject: false,
            } as HcuiEstimate,
          }),
        })
      );
    });
  });
});
