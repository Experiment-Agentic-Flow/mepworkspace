import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';

import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  EstimateInfo,
  EstimateWithCustomerId,
  LaborUnits,
  MeasurementSystem,
} from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Action } from '@ngrx/store';
import { EstimateDataService } from './../services/estimate-data.service';
import * as EstimateActions from './estimates.actions';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState } from './estimates.reducer';

describe('EstimatesEffects', () => {
  let actions$: Observable<Action>;
  let effects: EstimatesEffects;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;
  let projectsApi: ProjectsApi;
  let estimateDataService: EstimateDataService;
  let annotationsApi: AnnotationsApi;

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},
  };

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateProjectId$: of(),
      selectedEstimate$: of(),
      pendingUpdate: signal(null),
    });

    estimateDataService = MockService(EstimateDataService);

    const toastServiceStub = <ToastService>{
      success(message: string) {},
      error(message: string) {},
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

    projectsFacade = MockService(ProjectsFacade);
    projectsFacade.allUserProjects$ = of([] as ProjectResponse[]);

    projectsApi = MockService(ProjectsApi, {
      deletedProjectsIds$: of([]),
    });

    annotationsApi = MockService(AnnotationsApi, {
      updateAnnotationBaseFilters() {},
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
        EstimatesEffects,
        { provide: EstimateDataService, useValue: estimateDataService },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    });

    jest.spyOn(console, 'log');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    effects = TestBed.inject(EstimatesEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should return an action of projectsEffectsInit type', () => {
      effects = TestBed.inject(EstimatesEffects);

      const result = effects.ngrxOnInitEffects();

      expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
    });

    describe('setSelectedEstimateProject', () => {
      it('should get project if selected estimate project exists', () => {
        estimatesFacade.selectedEstimateProjectId$ = of('selected-project-id');
        effects = TestBed.inject(EstimatesEffects);

        jest.spyOn(projectsFacade, 'getProject');

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.getProject).toHaveBeenCalledWith('selected-project-id');
      });

      it('should select NO_PROJECT if selected estimate project id is NO_PROJECT', () => {
        estimatesFacade.selectedEstimateProjectId$ = of(NO_PROJECT);
        effects = TestBed.inject(EstimatesEffects);

        jest.spyOn(projectsFacade, 'selectProject');

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.selectProject).toHaveBeenCalledWith(NO_PROJECT);
      });

      it('should do nothing if selected estimate project id not defined (no estimate is selected)', () => {
        // If no estimate is selected we also don't want to reset the selected project, because we can't assume that
        // the user is outside the selected project's context. For example, in HCUI, if navigating from an estimate to
        // the Estimates page, the selected estimate is cleared, but the project should still be selected. (see
        // scenario of HON-25323)

        estimatesFacade.selectedEstimateProjectId$ = of(undefined);
        effects = TestBed.inject(EstimatesEffects);

        jest.spyOn(projectsFacade, 'getProject');
        jest.spyOn(projectsFacade, 'selectProject');

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.getProject).not.toHaveBeenCalled();
        expect(projectsFacade.selectProject).not.toHaveBeenCalled();
      });
    });
  });

  describe('loadAllEstimatesInfo$', () => {
    it('should call EstimateDataService', () => {
      actions$ = of(EstimateActions.loadAllEstimatesInfo({ userProjects: [] as ProjectResponse[] }));
      jest.spyOn(estimateDataService, 'loadCustomerEstimates').mockReturnValue(of([]));
      effects = TestBed.inject(EstimatesEffects);

      effects.loadAllEstimatesInfo$.subscribe();

      expect(estimateDataService.loadCustomerEstimates).toHaveBeenCalled();
    });

    it('should call loadAllEstimatesInfoSuccess and set projectName from userProjects and hasAccessToProject on true for all estimates whose project belongs to the user', () => {
      const date = new Date();
      const estimates = [
        {
          id: 'id1',
          name: 'estimate1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const allUserProjects = [
        {
          id: 'project-id1',
          name: 'project1',
        },
        {
          id: 'project-id2',
          name: 'project2',
        },
      ] as ProjectResponse[];
      const estimatesExpected = [
        {
          id: 'id1',
          name: 'estimate1',
          projectName: 'project1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
          hasAccessToProject: true,
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectName: 'project1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
          hasAccessToProject: true,
        },
      ] as EstimateInfo[];
      const serviceSpy = jest.spyOn(estimateDataService, 'loadCustomerEstimates').mockReturnValue(of(estimates));
      actions$ = hot('a', {
        a: EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }),
      });
      effects = TestBed.inject(EstimatesEffects);

      effects.loadAllEstimatesInfo$.subscribe();

      const expectedObservable = hot('a', {
        a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: estimatesExpected }),
      });
      expect(effects.loadAllEstimatesInfo$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should call loadAllEstimatesInfoSuccess and set projectName as notInvitedToProject and hasAccessToProject on false for all estimates whose project does not belongs to the user', () => {
      const date = new Date();
      const estimates = [
        {
          id: 'id1',
          name: 'estimate1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectId: 'project-id3',
          estimatorName: 'estimator',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
        },
      ] as EstimateInfo[];
      const allUserProjects = [
        {
          id: 'project-id1',
          name: 'project1',
        },
        {
          id: 'project-id2',
          name: 'project2',
        },
      ] as ProjectResponse[];
      const estimatesExpected = [
        {
          id: 'id1',
          name: 'estimate1',
          projectName: 'project1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
          hasAccessToProject: true,
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectName: 'Not Invited to Project',
          projectId: 'project-id3',
          estimatorName: 'estimator',
          dueDate: date,
          createdDate: date,
          status: 'Draft',
          hasAccessToProject: false,
        },
      ] as EstimateInfo[];
      const serviceSpy = jest.spyOn(estimateDataService, 'loadCustomerEstimates').mockReturnValue(of(estimates));
      const translocoService = TestBed.inject(TranslocoService);

      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'mepEstimates.notInvitedToProject') return 'Not Invited to Project';
      });
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('a', {
        a: EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }),
      });

      effects.loadAllEstimatesInfo$.subscribe();

      const expectedObservable = hot('a', {
        a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: estimatesExpected }),
      });
      expect(effects.loadAllEstimatesInfo$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should emit an error action when there has been error retrieving estimates', () => {
      const createEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'loadCustomerEstimates').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.loadAllEstimatesInfo({ userProjects: [] as ProjectResponse[] }) });

      const expectedObservable = hot('-a', { a: EstimateActions.loadAllEstimatesInfoFailure({ error: 'error' }) });
      expect(effects.loadAllEstimatesInfo$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(console.log).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('selectEstimate$', () => {
    it('should emit selectEstimateSuccess action with the payload of the retrieved estimate', () => {
      const createEstimateResponse = cold('-a|', { a: { id: 'estimate-1' } as Estimate }, null);
      jest.spyOn(estimateDataService, 'getEstimate').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.selectEstimate({ id: 'estimate-1' }) });
      expect(effects.loadAndSelectEstimate$).toBeObservable(
        hot('--a', {
          a: EstimateActions.selectEstimateSuccess({
            estimate: {
              id: 'estimate-1',
            } as Estimate,
          }),
        })
      );
    });

    it('should reset the base filters on estimate change', (done) => {
      jest.spyOn(estimateDataService, 'getEstimate').mockReturnValue(of({ id: 'estimate-1' } as Estimate));
      jest.spyOn(annotationsApi, 'updateAnnotationBaseFilters');

      actions$ = of(EstimateActions.selectEstimate({ id: 'estimate-1' }));
      effects = TestBed.inject(EstimatesEffects);

      effects.loadAndSelectEstimate$.subscribe(() => {
        expect(annotationsApi.updateAnnotationBaseFilters).toHaveBeenCalledWith(new AnnotationFilterState());
        done();
      });
    });

    it('should emit an error action when there has been error retrieving the estimate', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const createEstimateResponse = cold('#', null, errorResponse);
      jest.spyOn(estimateDataService, 'getEstimate').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.selectEstimate({ id: 'estimate-1' }) });

      const expectedObservable = hot('-a', { a: EstimateActions.selectEstimateFailure({ error: errorResponse }) });
      expect(effects.loadAndSelectEstimate$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(console.log).toHaveBeenCalledTimes(3);
      });
    });
  });

  describe('createEstimate$', () => {
    it('should call aptrinsicTrack()', () => {
      const aptrinsicSpy = jest.spyOn(aptrinsicStub, 'aptrinsicTrack');
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      jest.spyOn(estimateDataService, 'createEstimate').mockReturnValue(createdEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }));
      effects.createEstimate$.subscribe();

      expect(aptrinsicSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      const serviceSpy = jest.spyOn(estimateDataService, 'createEstimate').mockReturnValue(createdEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }));
      effects.createEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      jest.spyOn(estimateDataService, 'createEstimate').mockReturnValue(createdEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);
      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(effects.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateSuccess({ estimate: { id: 'estimate-id' } as Estimate }) })
      );
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const createEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'createEstimate').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      const expectedObservable = hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) });
      expect(effects.createEstimate$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(console.log).toHaveBeenCalledTimes(1);
      });
    });

    it('should display a red toaster when there has been error creating an estimate', () => {
      const createEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'createEstimate').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'mepEstimates.estimates.saveEstimateError') return 'Failed to save estimate';
      });

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      const expectedObservable = hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) });
      expect(effects.createEstimate$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
      });
    });
  });

  describe('editEstimate$', () => {
    it('should emit an action labor units changed when edit na mechanical v2 estimate success and labor units is changed', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      jest
        .spyOn(serviceStub, 'updateEstimate')
        .mockReturnValue(cold('-b|', { b: { id: 'estimate-id-1', laborUnits: LaborUnits.MCAALabor } as Estimate }));
      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          } as Estimate,
        }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('--(a)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
            } as Estimate,
            showSuccessToast: true,
          }),
        })
      );
    });

    it('should not set projectName if the selectedEstimateProjectId is the same as the projectId of the editEstimate action', () => {
      const editedEstimateResponse = of({
        id: 'estimate-id-1',
        name: 'name',
        projectId: 'project-id-1',
        projectName: 'project1',
        hasAccessToProject: false,
      } as Estimate);
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-1',
          name: 'projectName',
        } as ProjectResponse,
      ] as ProjectResponse[]);
      estimatesFacade.selectedEstimate$ = of({ projectId: 'project-id-1' } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(
        EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
          } as Estimate,
        })
      );

      const emits = [];
      effects.editEstimate$.subscribe((res) => emits.push(res));
      expect(emits[0]).toEqual(
        EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
            projectName: 'project1',
            hasAccessToProject: false,
          } as Estimate,
          showSuccessToast: true,
        })
      );
    });

    it('should add projectName and set hasAccessToProject on true if the project related to the edited estimate belongs to the user', () => {
      const editedEstimateResponse = of({
        id: 'estimate-id-1',
        name: 'name',
        projectId: 'project-id-1',
        projectName: 'project-name-11',
        hasAccessToProject: false,
      } as Estimate);
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);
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
      estimatesFacade.selectedEstimate$ = of({ projectId: 'selected-project-id' } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(
        EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
          } as Estimate,
        })
      );
      const emits = [];
      effects.editEstimate$.subscribe((res) => emits.push(res));
      expect(emits[0]).toEqual(
        EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
            projectName: 'project-name-1',
            hasAccessToProject: true,
          } as Estimate,
          showSuccessToast: true,
        })
      );
    });

    it(`should add translated projectName 'notInvitedToProject' and set access to project on false if the project related to the updated estimate does not belong to the user`, () => {
      const editedEstimateResponse = of({
        id: 'estimate-id-1',
        name: 'name',
        projectId: 'project-id-1',
        hasAccessToProject: false,
      } as Estimate);
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.selectedEstimate$ = of({ projectId: 'selected-project-id' } as Estimate);
      effects = TestBed.inject(EstimatesEffects);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'mepEstimates.notInvitedToProject') return 'Not Invited to Project';
      });

      actions$ = of(
        EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
            hasAccessToProject: false,
          } as Estimate,
        })
      );

      const emits = [];
      effects.editEstimate$.subscribe((res) => emits.push(res));
      expect(emits[0]).toEqual(
        EstimateActions.editEstimateSuccess({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
            projectName: 'Not Invited to Project',
            hasAccessToProject: false,
          } as Estimate,
          showSuccessToast: true,
        })
      );
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const createEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(createEstimateResponse);

      estimatesFacade.selectedEstimate$ = of({} as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      const expectedObservable = hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) });
      expect(effects.editEstimate$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(console.log).toHaveBeenCalledTimes(1);
      });
    });

    it('should call EstimateDataService', () => {
      const editedEstimateResponse = of({ id: 'estimate-id' } as Estimate);
      const serviceSpy = jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);

      estimatesFacade.selectedEstimate$ = of({} as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(
        EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Electrical,
            version: 2,
          } as Estimate,
        })
      );

      const emits = [];
      effects.editEstimate$.subscribe((res) => emits.push(res));

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should display a red toaster when there has been error when editing an estimate', () => {
      const editedEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);
      estimatesFacade.selectedEstimate$ = of({} as Estimate);
      effects = TestBed.inject(EstimatesEffects);
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'mepEstimates.estimates.saveEstimateError') return 'Failed to save estimate';
      });

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      const expectedObservable = hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) });
      expect(effects.editEstimate$).toBeObservable(expectedObservable);

      expect(expectedObservable).toSatisfyOnFlush(() => {
        expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
      });
    });
  });

  describe('selectNextEstimate$', () => {
    it(' should emit applyPendingChangesForSelectedEstimate action', () => {
      estimatesFacade.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.selectNextEstimate(),
      });

      const expectedObservable = hot('-a', {
        a: EstimateActions.applyPendingChangesForSelectedEstimate(),
      });
      expect(effects.selectNextEstimate$).toBeObservable(expectedObservable);
    });
  });

  describe('setNextEstimate', () => {
    it('should reset the base filters on estimate change from desktop application', (done) => {
      jest.spyOn(annotationsApi, 'updateAnnotationBaseFilters');

      actions$ = of(
        EstimateActions.setNextEstimate({ estimate: { customerId: 'customer-id' } as EstimateWithCustomerId })
      );
      effects = TestBed.inject(EstimatesEffects);

      effects.setNextEstimate$.subscribe(() => {
        expect(annotationsApi.updateAnnotationBaseFilters).toHaveBeenCalledWith(new AnnotationFilterState());
        done();
      });
    });
  });

  describe('applyPendingChangesForSelectedEstimate$', () => {
    it('should emit applyPendingChangesForSelectedEstimateSuccess action after update selected estimate with pending changes', () => {
      const estimate = {
        id: 'estimate-id',
        name: 'Selected Estimate',
        subJobs: [{ id: 'other-sub-job-id', name: 'other-sub-job-name' }],
      } as Estimate;

      const pendingUpdate: EstimatesState['pendingUpdate'] = {
        estimateId: 'estimate-id',
        subJobs: [{ id: 'sub-job-id', name: 'sub-job-name' }],
        industry: DiscriminatorIndustry.Mechanical,
        systemOfMeasurement: MeasurementSystem.UsScale,
      };
      estimatesFacade.selectedEstimate$ = of(estimate);
      estimatesFacade.pendingUpdate = signal(pendingUpdate);
      const updatedEstimate = { ...estimate, ...pendingUpdate } as Estimate;
      const editedEstimateResponse = cold('-a', { a: updatedEstimate });

      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(editedEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.applyPendingChangesForSelectedEstimate(),
      });

      expect(effects.applyPendingChangesForSelectedEstimate$).toBeObservable(
        hot('--a', { a: EstimateActions.applyPendingChangesForSelectedEstimateSuccess({ estimate: updatedEstimate }) })
      );
    });

    it(' should call updateEstimate service method', () => {
      const estimate = {
        id: 'estimate-id',
        name: 'Selected Estimate',
        subJobs: [{ id: 'sub-job-id', name: 'other-sub-job-name' }],
        industry: DiscriminatorIndustry.Mechanical,
      } as Estimate;
      const pendingUpdate: EstimatesState['pendingUpdate'] = {
        estimateId: 'estimate-id',
        subJobs: [{ id: 'sub-job-id', name: 'sub-job-name' }],
        systemOfMeasurement: MeasurementSystem.UsScale,
      };
      estimatesFacade.selectedEstimate$ = of(estimate);
      estimatesFacade.pendingUpdate = signal(pendingUpdate);
      const editedEstimateResponse = of(estimate);

      const updateEstimateSpy = jest
        .spyOn(estimateDataService, 'updateEstimate')
        .mockReturnValue(editedEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(EstimateActions.applyPendingChangesForSelectedEstimate());

      expect(effects.applyPendingChangesForSelectedEstimate$).toSatisfyOnFlush(() => {
        expect(updateEstimateSpy).toHaveBeenCalledWith({
          id: 'estimate-id',
          name: 'Selected Estimate',
          subJobs: [{ id: 'sub-job-id', name: 'sub-job-name' }],
          industry: pendingUpdate.industry,
          measurementSystem: pendingUpdate.systemOfMeasurement,
        });
      });
    });

    it('should emit an error action when there has been error applying pending changes for selected estimate', () => {
      const estimate = {
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate;
      estimatesFacade.selectedEstimate$ = of(estimate);
      const createEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'updateEstimate').mockReturnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);
      jest.spyOn(console, 'log').mockImplementation();

      actions$ = hot('-a', {
        a: EstimateActions.applyPendingChangesForSelectedEstimate(),
      });

      const expectedObservable = cold('-a', { a: EstimateActions.applyPendingChangesForSelectedEstimateFailure() });
      expect(effects.applyPendingChangesForSelectedEstimate$).toBeObservable(expectedObservable);
    });
  });

  describe('deleteEstimate$', () => {
    it('should return deleteEstimateSuccess action when estimate is successfully deleted', () => {
      jest
        .spyOn(estimateDataService, 'deleteEstimate')
        .mockReturnValue(cold('-b|', { b: { id: 'estimate-id' } as Estimate }));

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.deleteEstimate({ id: 'estimate-id' }),
      });

      expect(effects.deleteEstimate$).toBeObservable(
        hot('--(a)', { a: EstimateActions.deleteEstimateSuccess({ id: 'estimate-id' }) })
      );
    });

    it('should emit an error action when there has been error deleting an estimate', () => {
      effects = TestBed.inject(EstimatesEffects);

      const deleteEstimateResponse = cold('#', null, 'error');
      jest.spyOn(estimateDataService, 'deleteEstimate').mockReturnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteEstimate({ id: 'estimate-id' }) });

      expect(effects.deleteEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteEstimateFailure({ error: 'error' }) })
      );
    });

    it('should call EstimateDataService', () => {
      effects = TestBed.inject(EstimatesEffects);
      const deleteEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      const serviceSpy = jest.spyOn(estimateDataService, 'deleteEstimate').mockReturnValue(deleteEstimateResponse);
      actions$ = of(EstimateActions.deleteEstimate({ id: 'estimate-id' }));

      effects.deleteEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
