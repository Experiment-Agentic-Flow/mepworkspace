import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';

import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

import { HttpErrorResponse } from '@angular/common/http';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EstimateDataService } from './../services/estimate-data.service';
import * as EstimateActions from './estimates.actions';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('EstimatesEffects', () => {
  let actions$: Observable<any>;
  let effects: EstimatesEffects;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},
  };

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateProjectId$: of(),
      selectedEstimate$: of(),
    });

    spyOnAllFunctions(estimatesFacade);

    const toastServiceStub = <any>{
      success() {},
      error() {},
    };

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
    spyOnAllFunctions(projectsFacade);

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
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    spyOn(console, 'error');
  });

  it('should be created', () => {
    const effects = TestBed.inject(EstimatesEffects);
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
    });
  });

  describe('loadEstimates$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const estimateService = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('-a|', { a: <any>{ id: 'estimate-1' } }, null);
      spyOn(estimateService, 'getEstimate').and.returnValue(createEstimateResponse);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.loadEstimate({ id: 'estimate-1' }) });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', {
          a: EstimateActions.loadEstimateSuccess({
            estimate: <any>{
              id: 'estimate-1',
            },
          }),
        })
      );
    });

    it('should emit an error action when there has been error retrieving estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const createEstimateResponse = cold('#', null, errorResponse);
      spyOn(serviceStub, 'getEstimate').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimate({ id: 'estimate-1' }) });

      expect(subject.loadEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimateFailure({ error: errorResponse }) })
      );
      expect(console.error).toHaveBeenCalledTimes(3);
    });

    it('should emit an EstimatesLoaded action after success retrieving estimates', () => {
      const subject = TestBed.inject(EstimatesEffects);

      const estimateResponse = of([
        <any>{
          id: 'estimate-1',
          industry: DiscriminatorIndustry.Mechanical,
          region: 'UK',
          workBreakdownTreeList: [],
        },
      ]);

      const createdEstimateResponse = cold('a', { a: estimateResponse });

      const serviceStub = TestBed.inject(EstimateDataService);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesSuccess({ estimates: <any>estimateResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit an EstimatesLoaded action after success retrieving estimates when LC_BetaTesting flag is true', () => {
      const subject = TestBed.inject(EstimatesEffects);

      const estimateResponse = of([
        <any>{
          id: 'estimate-1',
          name: 'LiveCount Beta test',
          industry: DiscriminatorIndustry.Mechanical,
          region: 'UK',
          workBreakdownTreeList: [],
        },
      ]);

      const createdEstimateResponse = cold('a', { a: estimateResponse });

      const serviceStub = TestBed.inject(EstimateDataService);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesSuccess({ estimates: <any>estimateResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(of([]));
      actions$ = of(EstimateActions.loadEstimates());

      subject.loadEstimates$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('loadEstimatesInfo$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimatesInfo() });

      expect(subject.loadEstimatesInfo$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesInfoFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit an error action when there has been error retrieving estimates', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const createEstimateResponse = cold('#', null, errorResponse);
      spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimatesInfo() });

      expect(subject.loadEstimatesInfo$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesInfoFailure({ error: errorResponse }) })
      );
      expect(console.error).toHaveBeenCalledTimes(3);
    });

    it('should emit an LoadEstimatesInfoSuccess action after success retrieving estimates', () => {
      const subject = TestBed.inject(EstimatesEffects);

      const estimateResponse = of([
        <any>{
          id: 'estimate-1',
          name: 'estimate-name',
        },
      ]);

      const createdEstimateResponse = cold('a', { a: estimateResponse });

      const serviceStub = TestBed.inject(EstimateDataService);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimatesInfo() });

      expect(subject.loadEstimatesInfo$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesInfoSuccess({ estimates: <any>estimateResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(of([]));
      actions$ = of(EstimateActions.loadEstimatesInfo());

      subject.loadEstimatesInfo$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{ id: 'estimate-id' } }) })
      );
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);

      actions$ = of(EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }));
      subject.createEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should display red toaster when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });

    it('should call aptrinsicTrack()', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);

      actions$ = of(EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }));
      subject.createEstimate$.subscribe();

      expect(aptrinsicSpy).toHaveBeenCalled();
    });
  });

  describe('editEstimate$', () => {
    it('should emit an action labor units changed when edit na mechanical v2 estimate success and labor units is changed', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: <any>{ id: 'estimate-id-1', laborUnits: LaborUnits.MCAALabor } })
      );

      estimatesFacade.allEstimates$ = of([{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor }] as Estimate[]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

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

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              projectName: '',
            } as Estimate,
            removeFromActiveEstimates: false,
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

    it('should add projectName to the updated estimate data before emitting editEstimateSuccess', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              name: 'name',
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1', name: 'changed name', projectId: 'project-id-1' } as Estimate })
      );

      estimatesFacade.allEstimates$ = of([{ id: 'estimate-id-1', name: 'name' }] as Estimate[]);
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

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              name: 'changed name',
              projectId: 'project-id-1',
              projectName: 'project-name-1',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should add projectWithoutAccess as projectName to the updated estimate data if project not found in allUserProjects before emitting editEstimateSuccess', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              name: 'name',
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1', name: 'changed name', projectId: 'project-id-1' } as Estimate })
      );
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.projectWithoutAccess')
        .and.returnValue('Project without access');

      estimatesFacade.allEstimates$ = of([{ id: 'estimate-id-1', name: 'name' }] as Estimate[]);
      projectsFacade.allUserProjects$ = of([
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[]);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            name: 'name',
            projectId: 'project-id-1',
          } as Estimate,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              name: 'changed name',
              projectId: 'project-id-1',
              projectName: 'Project without access',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should change labor saving status true when edit na mechanical v2 estimate labor units is not changed', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(
        cold('-b|', { b: { id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } as Estimate })
      );
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.allEstimates$ = of([{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor }] as Estimate[]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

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

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
              projectName: '',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should change labor saving status true when edit na mechanical v1 estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: { id: 'estimate-id-1' } as Estimate }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.allEstimates$ = of([]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 1,
          } as Estimate,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              projectName: '',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should change labor saving status true when edit na electrical v2 estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: { id: 'estimate-id-1' } as Estimate }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.allEstimates$ = of([]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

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

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              projectName: '',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should change labor saving status true when edit uk estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          loadedEstimates: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: { id: 'estimate-id-1' } as Estimate }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('mepEstimates.estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      estimatesFacade.allEstimates$ = of([]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: {
            id: 'estimate-id-1',
            region: 'UK',
          } as Estimate,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: {
              id: 'estimate-id-1',
              projectName: '',
            } as Estimate,
            removeFromActiveEstimates: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      estimatesFacade.allEstimates$ = of([]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: { id: 'estimate-id' } as Estimate }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editedEstimateResponse = of(<any>{ id: 'estimate-id' });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);

      estimatesFacade.allEstimates$ = of([]);
      projectsFacade.allUserProjects$ = of([]);

      const subject = TestBed.inject(EstimatesEffects);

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
      subject.editEstimate$.subscribe((res) => emits.push(res));

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('selectNextEstimate$', () => {
    it('should emit success after successfully updating the selected estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const updatedEstimate = {
        id: 'estimate-id',
        name: 'Updated Estimate',
      } as Estimate;
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('a', { a: updatedEstimate }));

      estimatesFacade.selectedEstimate$ = of({
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.selectNextEstimate(),
      });

      expect(subject.selectNextEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateSuccess({ estimate: updatedEstimate }) })
      );
      expect(serviceStub.updateEstimate).toHaveBeenCalledWith({
        id: 'estimate-id',
        name: 'Selected Estimate',
      } as Estimate);
    });

    it('should emit an error action when there has been error updating the selected estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const updateEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(updateEstimateResponse);

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.selectNextEstimate(),
      });

      expect(subject.selectNextEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('revertEditedEstimateLaborUnits$', () => {
    it('should return edit success action when revert labor units changing success', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: <any>{ id: 'estimate-id' },
        }),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('--(a)', { a: EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'estimate-id' } }) })
      );
    });

    it('should return edit error action when revert labor units changing failed', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: <any>{ id: 'estimate-id' },
        }),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);
      actions$ = of(EstimateActions.revertEditedEstimateLaborUnits({ estimate: <any>{ id: 'estimate-id' } }));

      subject.revertEditedEstimateLaborUnits$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const deleteEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteEstimate({ id: 'estimate-id' }) });

      expect(subject.deleteEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteEstimateFailure({ error: 'error' }) })
      );
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const deleteEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);
      actions$ = of(EstimateActions.deleteEstimate({ id: 'estimate-id' }));

      subject.deleteEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
