import { inject, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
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
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { OrchestrationEffects } from './orchestration.effects';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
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

    const buildingDataSearchServiceStub = MockService(BuildingDataSearchService, {
      getFittingItemsLaborByLaborUnits(laborUnits: any, fittingItems: UpdateFittingItemLaborViewModel[]) {
        return EMPTY;
      },
    });

    const toastServiceStub = MockService(ToastService);

    const wbsFacadeStub: WbsFacade = <any>{
      getRegionalWbsReferenceDataByTierAndIndustry() {},
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      featureProFixedWBS$: EMPTY,
      featureEstimateLevelWBS$: EMPTY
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
        { provide: BuildingDataSearchService, useFactory: () => buildingDataSearchServiceStub },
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
          pendingEstimate:{ name: 'test' } as HcuiEstimateViewModel,
          pendingEstimateMode: PendingEstimateMode.None,
          managedEstimatePageFrom: null,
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
    it('should dispatch actions to selectProject and createEstimateWithWbs when createProjectFromEstimateCreationSuccess is dispatched and featureEstimateLevelWBS', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of(<any>{ projectId: null });
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Create);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureEstimateLevelWBS$ = of(true);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: HcuiEstimateActions.createEstimateWithWbs({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('createWbsForEstimates$', () => {
    [
     { featureProFixedWbs: true, tier: Tier.Pro },
     { featureProFixedWbs: false, tier: Tier.Base }
    ]
    .forEach((testcase) => {
      it('should dispatch a saveWbsForEstimate action when createEstimateWithWbs is dispatched', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureProFixedWBS$ = of(testcase.featureProFixedWbs);

        const CUSTOMER_FOREST_ID = 'customerForestId';
        const ESTIMATE_ID = 'estimateId';
        const wbsFacade = TestBed.inject(WbsFacade);
        wbsFacade.customerForestId$ = of(CUSTOMER_FOREST_ID);

        actions$ = hot('a', {
          a: HcuiEstimateActions.createEstimateWithWbs({
            estimate:{ id: ESTIMATE_ID, region: 'US', industry: DiscriminatorIndustry.Electrical } as HcuiEstimateViewModel
          }),
        });

        const subject = TestBed.inject(OrchestrationEffects);

        expect(subject.createWbsForEstimates$).toBeObservable(
          hot('a', {
            a: WbsActions.saveWbsForEstimate({
              wbsEstimateFilter: {
                industry: DiscriminatorIndustry.Electrical,
                tier: testcase.tier,
                region: 'US',
                customerForestId: CUSTOMER_FOREST_ID,
                estimateId: ESTIMATE_ID
              },
              estimate: <any>{
                id: ESTIMATE_ID,
                region: 'US',
                industry: DiscriminatorIndustry.Electrical
              }
            }),
          })
        );
      });
    });

    it('should dispatch a createEstimate action when saveWbsForEstimateSuccess is dispatched', () => {
      actions$ = hot('a', {
        a: WbsActions.saveWbsForEstimateSuccess({ wbsEstimateTrees: <WorkBreakdownTree[]>[{
          id: 'treeId',
          name: 'treeName',
          color: 'red',
          description: 'estimateId'
        }],
        estimate: <any>{
          id: 'estimateId',
          industry: DiscriminatorIndustry.Electrical,
          region: 'US',
          workBreakdownTreeList: []
        } }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createEstimateWhenWbsWasCreated$).toBeObservable(
        hot('a', {
          a: EstimateActions.createEstimate({
            estimate: <any>{
              id: 'estimateId',
              industry: DiscriminatorIndustry.Electrical,
              region: 'US',
              workBreakdownTreeList: [{
                id: 'treeId',
                name: 'treeName',
                color: 'red',
                description: 'estimateId'
              }]
            }
          })
        })
      );
    });

    it('should dispatch a failedEstimateWithWbsCreation action when saveWbsForEstimateError is dispatched', () => {
      actions$ = hot('a', {
        a: WbsActions.saveWbsForEstimateError()});

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.failedEstimateWithWbsCreation$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.failedEstimateWithWbsCreation()
        })
      );
    });
  });

  describe('editEstimateWhenNewProjectWasCreated$', () => {
    it('should dispatch an editEstimate action when createProjectFromEstimateCreationSuccess is dispatched and mode is edit and managedEstimatePageFrom is not AllEstimates', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of({ projectId: null } as HcuiEstimate);
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Edit);
      estimatesFacade.managedEstimatePageFrom$ = of(null);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.editEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('a', {
          a: EstimateActions.editEstimate({ estimate: <any>{ projectId: 'test' }, removeFromActiveEstimates: true }),
        })
      );
    });

    it('should dispatch an editEstimateFromAllEstimatesPage action when createProjectFromEstimateCreationSuccess is dispatched and mode is edit and managedEstimatePageFrom is AllEstimates', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of({ projectId: null } as HcuiEstimate);
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Edit);
      estimatesFacade.managedEstimatePageFrom$ = of(ManageEstimatePageFrom.AllEstimates);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.editEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('a', {
          a: HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate:{ projectId: 'test' }as HcuiEstimate}),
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

  it('should redirect to drawings when the selectEstimate action is dispatched', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    actions$ = hot('--a', { a: EstimateActions.selectEstimate({ id: 'id' }) });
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

  describe('Changing Labor Units', () => {
    it('should update existing estimate line items labor for US Mechanical estimate', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of([{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData }]));
      spyOn(estimateLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData, labor: 5 }])
        .and.returnValue(of(true));
      const buildingDataSearchService = TestBed.inject(BuildingDataSearchService);
      spyOn(buildingDataSearchService, 'getFittingItemsLaborByLaborUnits')
        .withArgs(LaborUnits.MCAALabor, [{ id: '1', size: 'size-1' }])
        .and.returnValue(of([{ id: '1', size: 'size-1', laborHours: 5 }]));

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('a', { a: EstimateActions.changeLaborSavingStatus({ change: false }) })
      );
    });

    it('should revert changed labor units for estimate if updating labor existing estimate line item failed', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of([{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData }]));
      spyOn(estimateLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData, labor: 5 }])
        .and.returnValue(of(false));
      const buildingDataSearchService = TestBed.inject(BuildingDataSearchService);
      spyOn(buildingDataSearchService, 'getFittingItemsLaborByLaborUnits')
        .withArgs(LaborUnits.MCAALabor, [{ id: '1', size: 'size-1' }])
        .and.returnValue(of([{ id: '1', size: 'size-1', laborHours: 5 }]));

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.laborUnitsUpdateError')
        .and.returnValue('Failed to update labor units');

      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('(ab)', {
          a: EstimateActions.revertEditedEstimateLaborUnits({
            estimate: <any>{ id: 'testid', laborUnits: LaborUnits.TrimbleLabor },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });

    it('should not change labor value if no line items available for an estimate', () => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of(undefined));

      const subject = TestBed.inject(OrchestrationEffects);

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('a', { a: EstimateActions.changeLaborSavingStatus({ change: false }) })
      );
    });

    it('should revert changed labor units for estimate if updating labor existing estimate line item failed', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of([{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData }]));
      spyOn(estimateLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData, labor: 5 }])
        .and.returnValue(throwError('error'));
      const buildingDataSearchService = TestBed.inject(BuildingDataSearchService);
      spyOn(buildingDataSearchService, 'getFittingItemsLaborByLaborUnits')
        .withArgs(LaborUnits.MCAALabor, [{ id: '1', size: 'size-1' }])
        .and.returnValue(of([{ id: '1', size: 'size-1', laborHours: 5 }]));

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.laborUnitsUpdateError')
        .and.returnValue('Failed to update labor units');

      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('(ab)', {
          a: EstimateActions.revertEditedEstimateLaborUnits({
            estimate: <any>{ id: 'testid', laborUnits: LaborUnits.TrimbleLabor },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });

    it('should revert changed labor units for estimate if error occured while getting fitting items labor by labor units', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of([{ itemId: '1', sizeString: 'size-1', catalog: Catalog.BuildingData }]));
      const buildingDataSearchService = TestBed.inject(BuildingDataSearchService);
      spyOn(buildingDataSearchService, 'getFittingItemsLaborByLaborUnits')
        .withArgs(LaborUnits.MCAALabor, [{ id: '1', size: 'size-1' }])
        .and.returnValue(throwError('error'));

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.laborUnitsUpdateError')
        .and.returnValue('Failed to update labor units');

      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('(ab)', {
          a: EstimateActions.revertEditedEstimateLaborUnits({
            estimate: <any>{ id: 'testid', laborUnits: LaborUnits.TrimbleLabor },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });

    it('should revert changed labor units for estimate if error occured while getting estimate line items for estimate', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(throwError('error'));

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({
          estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor },
          oldLaborUnits: LaborUnits.TrimbleLabor,
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.laborUnitsUpdateError')
        .and.returnValue('Failed to update labor units');

      expect(subject.laborUnitsChanged$).toBeObservable(
        hot('(ab)', {
          a: EstimateActions.revertEditedEstimateLaborUnits({
            estimate: <any>{ id: 'testid', laborUnits: LaborUnits.TrimbleLabor },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });
  });

  describe('updateEstimates$', () => {
    it('should dispatch [Estimates] EstimatesUpdated action on [Estimates] EstimatesLoaded when workBreakdownTreeList is empty', () => {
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

      const estimates = [
        <HcuiEstimate>{
          workBreakdownTreeList: [],
          estimateid: 'estimateId',
        },
      ];

      const expectedEstimates = [
        <HcuiEstimate>{
          workBreakdownTreeList: [
            <WorkBreakdownTree>{
              color: expectedWbsReferenceData[0].color,
              id: expectedWbsReferenceData[0].treeId,
              name: expectedWbsReferenceData[0].treeName,
            },
          ],
          estimateid: estimates[0].estimateid,
        },
      ];

      actions$ = hot('a', { a: EstimateActions.loadEstimatesSuccess({ estimates }) });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = spyOn(
        wbsFacade,
        'getRegionalWbsReferenceDataByTierAndIndustry'
      ).and.returnValue(of(expectedWbsReferenceData));

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.updateEstimates$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimates({ updatedEstimates: expectedEstimates }) })
      );
      expect(getRegionalWbsReferenceSpy).toHaveBeenCalled();
    });

    it('should dispatch [Estimates] EstimatesUpdated action with the workBreakdownTreeList on [Estimates] EstimatesLoaded', () => {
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

      const estimates = [
        <HcuiEstimate>{
          workBreakdownTreeList: [
            <WorkBreakdownTree>{
              color: expectedWbsReferenceData[0].color,
              id: expectedWbsReferenceData[0].treeId,
              name: expectedWbsReferenceData[0].treeName,
            },
          ],
          estimateid: 'estimateId',
        },
      ];

      actions$ = hot('a', { a: EstimateActions.loadEstimatesSuccess({ estimates }) });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTierAndIndustry');

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.updateEstimates$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimates({ updatedEstimates: estimates }) })
      );
      expect(getRegionalWbsReferenceSpy).not.toHaveBeenCalled();
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree}
          and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
          and ${ItemManagerActions.clearSelectedFavorite} actions on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', { a: EstimateActions.selectEstimate({ id: 'some-id' }) });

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

  describe('getRootFoldersFailure$', () => {
    [AssembliesActions.getRootFoldersFailure({ error: 'error' }), AssembliesActions.getRootFoldersEmpty()].forEach(
      (action) => {
        it('should call the toastService error', () => {
          const router = TestBed.inject(Router);
          spyOn(router, 'navigate');
          actions$ = hot('-a', {
            a: action,
          });
          const toastService = TestBed.inject(ToastService);
          spyOn(toastService, 'error');

          const effect = TestBed.inject(OrchestrationEffects);

          effect.getRootFoldersFailure$.subscribe();
          getTestScheduler().flush();

          expect(toastService.error).toHaveBeenCalledWith('', 'toastError', 5000, [
            'takeoff.assemblyLibraryUnavailable',
          ]);
          expect(router.navigate).toHaveBeenCalledWith(['current url']);
        });
      }
    );
  });

  it(`should dispatch ${LayersActions.initializeEstimateTree}
        and ${AnnotationsActions.updateCurrentAdderOrElevationValue}
        and ${ItemManagerActions.clearSelectedFavorite}
        actions on ${HcuiEstimateActions.duplicateEstimateSuccess}`, () => {
    actions$ = hot('a', { a: HcuiEstimateActions.duplicateEstimateSuccess({ duplicateEstimateInformation: <any>{} }) });
    const subject = TestBed.inject(OrchestrationEffects);

    expect(subject.duplicateEstimateSuccess$).toBeObservable(
      cold('(abc)', {
        a: LayersActions.initializeEstimateTree(),
        b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        c: ItemManagerActions.clearSelectedFavorite(),
      })
    );
  });

  it('should redirect to takeoff-options when the duplicateEstimateSuccess action is dispatched', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    actions$ = hot('--a', { a: HcuiEstimateActions.duplicateEstimateSuccess({ duplicateEstimateInformation: <any>{} }) });

    const subject = TestBed.inject(OrchestrationEffects);
    subject.duplicateEstimateSuccess$.subscribe();
    getTestScheduler().flush();

    expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
  });
});
