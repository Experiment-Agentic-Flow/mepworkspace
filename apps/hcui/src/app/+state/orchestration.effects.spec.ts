import { inject, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { OrchestrationEffects } from './orchestration.effects';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
      url: 'current url',
    };

    const hcuiEstimatesFacadeStub: HcuiEstimatesFacade = <any>{
      pendingEstimate$: EMPTY,
      pendingEstimateMode$: EMPTY,
    };

    const estimateLineItemSummaryServiceStub = MockService(EstimateLineItemSummaryService, {
      getEstimateLineItemsForPriceUpdate(estimateId: string, catalogs: string[]) {
        return EMPTY;
      },
      applyEstimateLineItemsForPriceUpdate(estimateId: string, updates: EstimateLineItemPriceUpdate[]) {
        return EMPTY;
      },
    });

    const toastServiceStub = MockService(ToastService);

    const wbsFacadeStub: WbsFacade = <any>{
      getRegionalWbsReferenceDataByTierAndIndustry() {},
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      featureProFixedWBS$: EMPTY,
      featureEstimateLevelWBS$: EMPTY,
    };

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
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => hcuiEstimatesFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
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
      spyOn(router, 'navigate');

      const projectCreated: any = ProjectsActions.createProjectSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToProjectEstimates$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['./test/estimates'], { state: { waitForResolver: false } });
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

  describe('createProjectFromEstimateCreation$', () => {
    it('should dispatch a createProjectFromEstimateCreation action when manageEstimateWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate: { name: 'test' } as HcuiEstimateViewModel,
          pendingEstimateMode: PendingEstimateMode.None,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectFromEstimateCreation$).toBeObservable(
        hot('a', {
          a: HcuiProjectsActions.createProjectFromEstimateCreation('test'),
        })
      );
    });
  });

  describe('failedCreateProjectFromEstimateCreation$', () => {
    it('should dispatch a failedCreateProjectFromEstimateCreation action when createProjectError is dispatched', () => {
      actions$ = hot('a', {
        a: ProjectsActions.createProjectError(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.failedCreateProjectFromEstimateCreation$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.failedProjectCreationFromManageEstimate(),
        })
      );
    });
  });

  describe('createEstimateWhenNewProjectWasCreated$', () => {
    it('should dispatch actions to selectProject and createEstimate when createProjectFromEstimateCreationSuccess is dispatched and no featureEstimateLevelWBS', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of(<any>{ projectId: null });
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Create);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureEstimateLevelWBS$ = of(false);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('editEstimateWhenNewProjectWasCreated$', () => {
    it('should dispatch an editEstimate action when createProjectFromEstimateCreationSuccess is dispatched and mode is edit and managedEstimatePageFrom is not AllEstimates', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of({ projectId: null } as HcuiEstimate);
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Edit);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.editEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('a', {
          a: EstimateActions.editEstimate({ estimate: <Estimate>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('navigateToDrawings$', () => {
    it('should redirect to takeoff-options when the createEstimateSuccess action is dispatched and the drawingList feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      actions$ = hot('--a', { a: EstimateActions.createEstimateSuccess(<any>{}) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
    });
  });

  it('should redirect to drawings when the selectEstimateSuccess action is dispatched', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    actions$ = hot('--a', { a: EstimateActions.selectEstimateSuccess({ estimate: <Estimate>{ id: 'id' } }) });
    const subject = TestBed.inject(OrchestrationEffects);

    subject.navigateFromEstimateSelectedToDrawings$.subscribe();
    getTestScheduler().flush();

    expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
  });

  describe('api errors', () => {
    it('should redirect to api error on estimates api error', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const apiError = EstimateActions.apiErrorEstimates({ error: 'estimate-id' });

      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => emits.push(e));

      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({ test: 'test' });
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(
        ['apiError'],
        Object({
          queryParams: Object({ errorMessage: '{"error":"estimate-id","type":"[Estimates] API Error Estimates"}' }),
        })
      );
    });

    it('should redirect to api error on closeout api error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorCloseout = new ApiErrorCloseout('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => emits.push(e));
      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({});
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(
        ['apiError'],
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Closeout"}' }) })
      );
    });
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  describe('updateEstimate$', () => {
    it('should dispatch [Estimates] Update Estimate action on [Estimates] Select Estimate Success when workBreakdownTreeList is empty', () => {
      const expectedWbsReferenceData = [
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Electrical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
        },
      ];

      const estimate = <HcuiEstimate>{
        workBreakdownTreeList: [],
        estimateid: 'estimateId',
      };

      const expectedEstimate = <HcuiEstimate>{
        workBreakdownTreeList: [
          <WorkBreakdownTree>{
            color: expectedWbsReferenceData[0].color,
            id: expectedWbsReferenceData[0].treeId,
            name: expectedWbsReferenceData[0].treeName,
          },
        ],
        estimateid: estimate.estimateid,
      };

      actions$ = hot('a', { a: EstimateActions.selectEstimateSuccess({ estimate }) });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = spyOn(
        wbsFacade,
        'getRegionalWbsReferenceDataByTierAndIndustry'
      ).and.returnValue(of(expectedWbsReferenceData));

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.updateEstimate$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimate({ updatedEstimate: expectedEstimate }) })
      );
      expect(getRegionalWbsReferenceSpy).toHaveBeenCalled();
    });

    it('should dispatch [Estimates] Update Estimate action with the workBreakdownTreeList on [Estimates] Select Estimate Success', () => {
      const expectedWbsReferenceData = [
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Electrical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
        },
      ];

      const estimate = <HcuiEstimate>{
        workBreakdownTreeList: [
          <WorkBreakdownTree>{
            color: expectedWbsReferenceData[0].color,
            id: expectedWbsReferenceData[0].treeId,
            name: expectedWbsReferenceData[0].treeName,
          },
        ],
        estimateid: 'estimateId',
      };

      actions$ = hot('a', { a: EstimateActions.selectEstimateSuccess({ estimate }) });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTierAndIndustry');

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.updateEstimate$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimate({ updatedEstimate: estimate }) })
      );
      expect(getRegionalWbsReferenceSpy).not.toHaveBeenCalled();
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree}
          and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
          and ${ItemManagerActions.clearSelectedFavorite} actions on ${EstimateActions.selectEstimateSuccess}`, () => {
      actions$ = hot('a', {
        a: EstimateActions.selectEstimateSuccess({
          estimate: <Estimate>{ id: 'some-id' }
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectOrCreateEstimate$).toBeObservable(
        cold('(abc)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          c: ItemManagerActions.clearSelectedFavorite(),
        })
      );
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree}
        and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
        and ${ItemManagerActions.clearSelectedFavorite}
    actions on ${EstimateActions.createEstimateSuccess}`, () => {
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{} }) });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectOrCreateEstimate$).toBeObservable(
        cold('(abc)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          c: ItemManagerActions.clearSelectedFavorite(),
        })
      );
    });
  });

  it('should dispatch [Drawings] Clear Drawings action on [Estimates] Clear Selected Estimate action', () => {
    actions$ = hot('a', {
      a: EstimateActions.clearSelectedEstimate(),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.clearDrawings$).toBeObservable(hot('a', { a: new DrawingsActions.ClearDrawings() }));
  });

  it(`should dispatch ${LayersActions.initializeEstimateTree},
        ${AnnotationsActions.updateCurrentAdderOrElevationValue},
        ${ItemManagerActions.clearSelectedFavorite}
        and ${ProjectsActions.selectProject}
        actions on ${HcuiEstimateActions.createEstimateJobSuccess}`, () => {
    const projectId = 'proj1';
    actions$ = hot('a', {
      a: HcuiEstimateActions.createEstimateJobSuccess({
        createEstimateInformation: <any>{ estimate: <any>{ projectId: projectId } },
      }),
    });
    const subject = TestBed.inject(OrchestrationEffects);

    expect(subject.createEstimateJobSuccess$).toBeObservable(
      cold('(abcd)', {
        a: LayersActions.initializeEstimateTree(),
        b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        c: ItemManagerActions.clearSelectedFavorite(),
        d: ProjectsActions.selectProject(projectId),
      })
    );
  });

  it('should redirect to takeoff-options when the createEstimateJobSuccess action is dispatched', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    actions$ = hot('--a', {
      a: HcuiEstimateActions.createEstimateJobSuccess({
        createEstimateInformation: <any>{ estimate: <any>{ projectId: '12' } },
      }),
    });

    const subject = TestBed.inject(OrchestrationEffects);
    subject.createEstimateJobSuccess$.subscribe();
    getTestScheduler().flush();

    expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
  });
});
