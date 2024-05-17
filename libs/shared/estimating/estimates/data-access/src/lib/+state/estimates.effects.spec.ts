import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';

import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Estimate, EstimateInfo, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

import { HttpErrorResponse } from '@angular/common/http';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Action } from '@ngrx/store';
import { EstimateDataService } from './../services/estimate-data.service';
import * as EstimateActions from './estimates.actions';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

describe('EstimatesEffects', () => {
  let actions$: Observable<Action>;
  let effects: EstimatesEffects;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;
  let projectsApi: ProjectsApi;
  let estimateDataService: EstimateDataService;

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},
  };

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateProjectId$: of(),
      selectedEstimate$: of(),
    });
    spyOnAllFunctions(estimatesFacade);

    estimateDataService = MockService(EstimateDataService);

    const toastServiceStub = <any>{
      success() {},
      error() {},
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
    spyOnAllFunctions(projectsFacade);
    projectsFacade.allUserProjects$ = of([] as ProjectResponse[]);

    projectsApi = MockService(ProjectsApi, {
      deletedProjectsIds$: of([]),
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
      ],
    });

    spyOn(console, 'error');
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

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.getProject).toHaveBeenCalledWith('selected-project-id');
      });

      it('should select NO_PROJECT if selected estimate project id is NO_PROJECT', () => {
        estimatesFacade.selectedEstimateProjectId$ = of(NO_PROJECT);
        effects = TestBed.inject(EstimatesEffects);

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

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.getProject).not.toHaveBeenCalled();
        expect(projectsFacade.selectProject).not.toHaveBeenCalled();
      });

      it('should do nothing if the selected estimate project id is found in the list of deleted projects in Connect', () => {
        estimatesFacade.selectedEstimateProjectId$ = of('id');
        projectsApi.deletedProjectsIds$ = of(['id']);
        effects = TestBed.inject(EstimatesEffects);

        const result = effects.ngrxOnInitEffects();

        expect(result.type).toEqual(EstimateActions.estimatesEffectsInit.type);
        expect(projectsFacade.getProject).not.toHaveBeenCalled();
      });
    });
  });

  describe('loadAllEstimatesInfo$', () => {
    it('should call EstimateDataService', () => {
      actions$ = of(EstimateActions.loadAllEstimatesInfo({ userProjects: [] as ProjectResponse[] }));
      spyOn(estimateDataService, 'loadCustomerEstimates').and.returnValue(of([]));
      effects = TestBed.inject(EstimatesEffects);

      effects.loadAllEstimatesInfo$.subscribe();

      expect(estimateDataService.loadCustomerEstimates).toHaveBeenCalled();
    });

    it('should call loadAllEstimatesInfoSuccess and set projectName from userProjects and hasAccessToProject on true for all estimates whose project belongs to the user', () => {
      const estimates = [
        {
          id: 'id1',
          name: 'estimate1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: new Date(),
          createdDate: new Date(),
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
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          hasAccessToProject: true,
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectName: 'project1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          hasAccessToProject: true,
        },
      ] as EstimateInfo[];
      const serviceSpy = spyOn(estimateDataService, 'loadCustomerEstimates').and.returnValue(of(estimates));
      actions$ = hot('a', {
        a: EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }),
      });
      effects = TestBed.inject(EstimatesEffects);

      effects.loadAllEstimatesInfo$.subscribe();

      expect(effects.loadAllEstimatesInfo$).toBeObservable(
        hot('a', { a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: estimatesExpected }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call loadAllEstimatesInfoSuccess and set projectName as notInvitedToProject and hasAccessToProject on false for all estimates whose project does not belongs to the user', () => {
      const estimates = [
        {
          id: 'id1',
          name: 'estimate1',
          projectId: 'project-id1',
          estimatorName: 'name',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectId: 'project-id3',
          estimatorName: 'estimator',
          dueDate: new Date(),
          createdDate: new Date(),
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
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          hasAccessToProject: true,
        },
        {
          id: 'id2',
          name: 'estimate2',
          projectName: 'Not Invited to Project',
          projectId: 'project-id3',
          estimatorName: 'estimator',
          dueDate: new Date(),
          createdDate: new Date(),
          status: 'Draft',
          hasAccessToProject: false,
        },
      ] as EstimateInfo[];
      const serviceSpy = spyOn(estimateDataService, 'loadCustomerEstimates').and.returnValue(of(estimates));
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('a', {
        a: EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }),
      });

      effects.loadAllEstimatesInfo$.subscribe();

      expect(effects.loadAllEstimatesInfo$).toBeObservable(
        hot('a', { a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: estimatesExpected }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit an error action when there has been error retrieving estimates', () => {
      const createEstimateResponse = cold('#', null, 'error');
      spyOn(estimateDataService, 'loadCustomerEstimates').and.returnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.loadAllEstimatesInfo({ userProjects: [] as ProjectResponse[] }) });

      expect(effects.loadAllEstimatesInfo$).toBeObservable(
        hot('-a', { a: EstimateActions.loadAllEstimatesInfoFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });
  });

  describe('selectEstimate$', () => {
    it('should emit selectEstimateSuccess action with the payload of the retrieved estimate', () => {
      const createEstimateResponse = cold('-a|', { a: { id: 'estimate-1' } as Estimate }, null);
      spyOn(estimateDataService, 'getEstimate').and.returnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.selectEstimate({ id: 'estimate-1' }) });
      expect(effects.selectEstimate$).toBeObservable(
        hot('--a', {
          a: EstimateActions.selectEstimateSuccess({
            estimate: {
              id: 'estimate-1',
            } as Estimate,
          }),
        })
      );
    });

    it('should emit an error action when there has been error retrieving the estimate', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const createEstimateResponse = cold('#', null, errorResponse);
      spyOn(estimateDataService, 'getEstimate').and.returnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.selectEstimate({ id: 'estimate-1' }) });

      expect(effects.selectEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.selectEstimateFailure({ error: errorResponse }) })
      );
      expect(console.error).toHaveBeenCalledTimes(3);
    });
  });

  describe('createEstimate$', () => {
    it('should call aptrinsicTrack()', () => {
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      spyOn(estimateDataService, 'createEstimate').and.returnValue(createdEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }));
      effects.createEstimate$.subscribe();

      expect(aptrinsicSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      const serviceSpy = spyOn(estimateDataService, 'createEstimate').and.returnValue(createdEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = of(EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }));
      effects.createEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const createdEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      spyOn(estimateDataService, 'createEstimate').and.returnValue(createdEstimateResponse);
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
      spyOn(estimateDataService, 'createEstimate').and.returnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(effects.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should display a red toaster when there has been error creating an estimate', () => {
      const createEstimateResponse = cold('#', null, 'error');
      spyOn(estimateDataService, 'createEstimate').and.returnValue(createEstimateResponse);
      effects = TestBed.inject(EstimatesEffects);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(effects.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });
  });

  describe('editEstimate$', () => {
    it('should emit an action labor units changed when edit na mechanical v2 estimate success and labor units is changed', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1', laborUnits: LaborUnits.MCAALabor } as Estimate })
      );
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
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
            } as Estimate,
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

    it('should emit an action changeLaborSavingStatus when edit na mechanical v2 estimate labor units is not changed', () => {
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate })
      );
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          } as Estimate,
        }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            } as Estimate,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should emit an action changeLaborSavingStatus when edit na electrical v2 estimate', () => {
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1' } as Estimate })
      );
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.selectedEstimate$ = of({} as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Electrical,
            version: 2,
          } as Estimate,
        }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
            } as Estimate,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should emit an action changeLaborSavingStatus when edit uk estimate', () => {
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1' } as Estimate })
      );
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.selectedEstimate$ = of({} as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            region: 'UK',
          } as Estimate,
        }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
            } as Estimate,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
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
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);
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
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);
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
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);
      estimatesFacade.selectedEstimate$ = of({ projectId: 'selected-project-id' } as Estimate);
      effects = TestBed.inject(EstimatesEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.notInvitedToProject')
        .and.returnValue('Not Invited to Project');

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
        })
      );
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const createEstimateResponse = cold('#', null, 'error');
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(createEstimateResponse);

      estimatesFacade.selectedEstimate$ = of({} as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const editedEstimateResponse = of({ id: 'estimate-id' } as Estimate);
      const serviceSpy = spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);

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
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);
      estimatesFacade.selectedEstimate$ = of({} as Estimate);
      effects = TestBed.inject(EstimatesEffects);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(effects.editEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });
  });

  describe('selectNextEstimate$', () => {
    it('should emit success after successfully updating the selected estimate', () => {
      const updatedEstimate = {
        id: 'estimate-id',
        name: 'Updated Estimate',
      } as Estimate;
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(cold('a', { a: updatedEstimate }));

      estimatesFacade.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.selectNextEstimate(),
      });

      expect(effects.selectNextEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateSuccess({ estimate: updatedEstimate }) })
      );
      expect(estimateDataService.updateEstimate).toHaveBeenCalledWith({
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate);
    });

    it('should emit an error action when there has been error updating the selected estimate', () => {
      const updateEstimateResponse = cold('#', null, 'error');
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(updateEstimateResponse);

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.selectNextEstimate(),
      });

      expect(effects.selectNextEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('revertEditedEstimateLaborUnits$', () => {
    it('should return edit success action when revert labor units changing success', () => {
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id' } as Estimate })
      );

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: { id: 'estimate-id' } as Estimate,
        }),
      });

      expect(effects.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('--(a)', { a: EstimateActions.editEstimateSuccess({ estimate: { id: 'estimate-id' } as Estimate }) })
      );
    });

    it('should return edit error action when revert labor units changing failed', () => {
      const updateEstimateResponse = cold('#', null, 'error');
      spyOn(estimateDataService, 'updateEstimate').and.returnValue(updateEstimateResponse);

      effects = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: { id: 'estimate-id' } as Estimate,
        }),
      });

      expect(effects.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should call EstimateDataService', () => {
      const effects = TestBed.inject(EstimatesEffects);
      const editedEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      const serviceSpy = spyOn(estimateDataService, 'updateEstimate').and.returnValue(editedEstimateResponse);
      actions$ = of(EstimateActions.revertEditedEstimateLaborUnits({ estimate: { id: 'estimate-id' } as Estimate }));

      effects.revertEditedEstimateLaborUnits$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate$', () => {
    it('should return deleteEstimateSuccess action when estimate is successfully deleted', () => {
      spyOn(estimateDataService, 'deleteEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id' } as Estimate })
      );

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
      spyOn(estimateDataService, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteEstimate({ id: 'estimate-id' }) });

      expect(effects.deleteEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteEstimateFailure({ error: 'error' }) })
      );
    });

    it('should call EstimateDataService', () => {
      effects = TestBed.inject(EstimatesEffects);
      const deleteEstimateResponse = cold('a', { a: { id: 'estimate-id' } as Estimate });
      const serviceSpy = spyOn(estimateDataService, 'deleteEstimate').and.returnValue(deleteEstimateResponse);
      actions$ = of(EstimateActions.deleteEstimate({ id: 'estimate-id' }));

      effects.deleteEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
