import { inject, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions as HcuiEstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { OrchestrationEffects } from './orchestration.effects';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
      url: 'current url',
    };

    const estimateLineItemSummaryServiceStub = MockService(EstimateLineItemSummaryService, {
      getEstimateLineItemsForPriceUpdate(estimateId: string, catalogs: string[]) {
        return EMPTY;
      },
      applyEstimateLineItemsForPriceUpdate(estimateId: string, updates: EstimateLineItemPriceUpdate[]) {
        return EMPTY;
      },
    });

    const estimateFacadeStub: EstimatesFacade = <any>{
      selectedEstimate$: EMPTY,
    };

    const estimateLastOpenedServiceStub = MockService(EstimateLastOpenedService, {
      updateEstimateLastOpened: jest.fn(),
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
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: EstimateLastOpenedService, useFactory: () => estimateLastOpenedServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToProjectEstimates$', () => {
    it('should redirect to ./{id}/estimates when the createProjectSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const projectCreated: any = ProjectsActions.createProjectSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToProjectEstimates$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith(['./test/estimates'], { state: { waitForResolver: false } });
      });
    });
  });

  describe('deleteAllEstimatesFromJustDeletedProject$', () => {
    it('should dispatch actions to deleteAllEstimatesForProject and deleteProjectFinished when deleteProjectSuccess is dispatched', () => {
      actions$ = hot('a', { a: ProjectsActions.deleteProjectSuccess('test') });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.deleteAllEstimatesFromJustDeletedProject$).toBeObservable(
        hot('(ab)', {
          a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'test' }),
          b: ProjectsActions.deleteProjectFinished(),
        })
      );
    });
  });

  describe('navigateToDrawings$', () => {
    it('should redirect to takeoff-options when the createEstimateSuccess action is dispatched and the drawingList feature flag is true', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      actions$ = hot('--a', { a: EstimateActions.createEstimateSuccess(<any>{}) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToDrawings$.subscribe(() => {
        expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
      });
    });
  });

  it('should redirect to drawings when the loadAndSelectEstimateSuccess action is dispatched', () => {
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');

    actions$ = hot('--a', { a: EstimateActions.loadAndSelectEstimateSuccess({ estimate: <Estimate>{ id: 'id' } }) });
    const subject = TestBed.inject(OrchestrationEffects);

    subject.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });
  });

  describe('api errors', () => {
    it('should redirect to api error on estimates api error', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const apiError = EstimateActions.apiErrorEstimates({ error: 'estimate-id' });

      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => {
        emits.push(e);
        expect(emits[0]).toEqual([apiError, true]);

        jest.spyOn(subject, 'navigateApiError');
        subject.navigateApiError({ test: 'test' });
        expect(subject.navigateApiError).toHaveBeenCalled();

        expect(router.navigate).toHaveBeenCalledWith(
          ['apiError'],
          Object({
            queryParams: Object({ errorMessage: '{"error":"estimate-id","type":"[Estimates] API Error Estimates"}' }),
          })
        );
      });
    });

    it('should redirect to api error on closeout api error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const apiError: ApiErrorCloseout = new ApiErrorCloseout('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => {
        emits.push(e);
        expect(emits[0]).toEqual([apiError, true]);

        jest.spyOn(subject, 'navigateApiError');
        subject.navigateApiError({});
        expect(subject.navigateApiError).toHaveBeenCalled();

        expect(router.navigate).toHaveBeenCalledWith(
          ['apiError'],
          Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Closeout"}' }) })
        );
      });
    });
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree}
          and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
          actions on ${EstimateActions.loadAndSelectEstimateSuccess}`, () => {
      actions$ = hot('a', {
        a: EstimateActions.loadAndSelectEstimateSuccess({
          estimate: <Estimate>{ id: 'some-id' },
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectOrCreateEstimate$).toBeObservable(
        cold('(ab)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        })
      );
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree}
        and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
    actions on ${EstimateActions.createEstimateSuccess}`, () => {
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{} }) });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectOrCreateEstimate$).toBeObservable(
        cold('(ab)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        })
      );
    });
  });

  it('should dispatch [Drawings] Clear Drawings action on [Estimates] Clear Selected Estimate action', () => {
    actions$ = hot('a', {
      a: EstimateActions.clearSelectedEstimate(),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.clearDrawings$).toBeObservable(hot('a', { a: DrawingsActions.clearDrawings() }));
  });

  it(`should dispatch ${LayersActions.initializeEstimateTree},
        ${AnnotationsActions.updateCurrentAdderOrElevationValue},
        and ${ProjectsActions.selectProject}
        actions on ${HcuiEstimateActions.createEstimateByOrchestratorSuccess}`, () => {
    const projectId = 'proj1';
    actions$ = hot('a', {
      a: HcuiEstimateActions.createEstimateByOrchestratorSuccess({
        createEstimateInformation: <any>{ estimate: <any>{ projectId: projectId } },
      }),
    });
    const subject = TestBed.inject(OrchestrationEffects);

    expect(subject.createEstimateSuccess$).toBeObservable(
      cold('(abc)', {
        a: LayersActions.initializeEstimateTree(),
        b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        c: ProjectsActions.selectProject(projectId),
      })
    );
  });

  it('should redirect to takeoff-options when the createEstimateByOrchestratorSuccess action is dispatched and update the last opened estimate', () => {
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');

    const estimateLastOpenedService = TestBed.inject(EstimateLastOpenedService);
    const estimate = { id: 'test-estimate-id', projectId: '12' };

    actions$ = hot('--a', {
      a: HcuiEstimateActions.createEstimateByOrchestratorSuccess({
        createEstimateInformation: <any>{ estimate: estimate },
      }),
    });

    const subject = TestBed.inject(OrchestrationEffects);
    subject.createEstimateSuccess$.subscribe(() => {
      expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
      expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith(estimate.id);
    });
  });

  it(`should dispatch ${LayersActions.initializeEstimateTree},
    ${AnnotationsActions.updateCurrentAdderOrElevationValue}
    and ${ProjectsActions.selectProject}
    actions on ${HcuiEstimateActions.openEstimateOnCreateSuccess}`, () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    const projectId = 'proj1';
    estimateFacade.selectedEstimate$ = of(<any>{
      projectId: projectId,
    });

    actions$ = hot('a', {
      a: HcuiEstimateActions.openEstimateOnCreateSuccess(),
    });
    const subject = TestBed.inject(OrchestrationEffects);

    expect(subject.openEstimateOnCreateSuccess$).toBeObservable(
      cold('(abc)', {
        a: LayersActions.initializeEstimateTree(),
        b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        c: ProjectsActions.selectProject(projectId),
      })
    );
  });

  it('should redirect to takeoff-options when the openEstimateOnCreateSuccess action is dispatched', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of(<any>{
      projectId: 'projectId',
    });

    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');

    actions$ = hot('--a', {
      a: HcuiEstimateActions.openEstimateOnCreateSuccess(),
    });

    const subject = TestBed.inject(OrchestrationEffects);
    subject.openEstimateOnCreateSuccess$.subscribe(() => {
      expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
    });
  });
});
