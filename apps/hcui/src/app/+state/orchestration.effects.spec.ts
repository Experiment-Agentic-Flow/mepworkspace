import { inject, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { CustomSizeAdded } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import {
  ApplyPricingUpdateSuccess,
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/summary/data-access';
import * as AutomaticFittingsActions from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade, AnnotationsState } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { OrchestrationEffects } from './orchestration.effects';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const annotationsFacadeStub: AnnotationsFacade = <any>{
      deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {},
      currentAnnotation$: of(),
    };

    const estimateTakeoffFacadeStub = <any>{
      get estimateItemToCreate$() {
        return EMPTY;
      },
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      selectedDrawing$: of(),
      allDrawings$: of([]),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
      license$: EMPTY,
      loaded$: EMPTY,
      get featureAutomaticFittings$() {
        return EMPTY;
      },
      get featureDevAddTakeoffSaga$() {
        return EMPTY;
      },
      get featureDevRefactorTakeoff$() {
        return EMPTY;
      },
      get featureLinkUnlinkAnnotation$() {
        return EMPTY;
      },
      get featureDeleteTakeoffSaga$() {
        return EMPTY;
      },
    };

    const hcuiEstimatesFacadeStub: HcuiEstimatesFacade = <any>{
      pendingEstimate$: EMPTY,
      pendingEstimateMode$: EMPTY,
    };

    const priceLaborServiceStub = <any>{
      calculateTotalPriceLabor(payload: PriceLaborPayload) {},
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

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: PriceLaborService, useFactory: () => priceLaborServiceStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: BuildingDataSearchService, useFactory: () => buildingDataSearchServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => hcuiEstimatesFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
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
          pendingEstimate: <any>{ name: 'test' },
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
    it('should dispatch actions to selectProject, createEstimate and resetUsedWorkBreakdowns when createProjectFromEstimateCreationSuccess is dispatched', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of(<any>{ projectId: null });
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Create);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('(abc)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <any>{ projectId: 'test' } }),
          c: WbsActions.resetUsedWorkBreakdowns(),
        })
      );
    });
  });

  describe('editEstimateWhenNewProjectWasCreated$', () => {
    it('should dispatch an editEstimate action when createProjectFromEstimateCreationSuccess is dispatched and mode is edit', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of(<any>{ projectId: null });
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Edit);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.editEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('a', {
          a: EstimateActions.editEstimate({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });

  describe('deleteLineItemsByAnnotationGroupSuccess$', () => {
    it('should call annotationsFacade.deleteAnnotationGroupByEstimateLineItemId with the fittingId from the deleteLineItemsByAnnotationGroupSuccess action', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      actions$ = hot('a', { a: EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: 'id' }) });
      const subject = TestBed.inject(OrchestrationEffects);
      subject.deleteLineItemsByAnnotationGroupSuccess$.subscribe();
      getTestScheduler().flush();

      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalledWith('id');
    });
  });

  describe('navigateToDrawings$', () => {
    it('should redirect to takeoff-options when the createEstimateSuccess action is dispatched and the drawingList feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);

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

  it('should disptach an action to load the specified estimate after a price update has successfully been applied', () => {
    actions$ = hot('a', { a: new ApplyPricingUpdateSuccess('estimate-id') });
    const subject = TestBed.inject(OrchestrationEffects);
    expect(subject.priceUpdateApplied$).toBeObservable(
      hot('a', { a: EstimateActions.loadEstimate({ id: 'estimate-id' }) })
    );
  });

  it('should dispatch an action to add in state the new custom size added after new size is created in takeoff', () => {
    const sizes = ['1', '2', '3'];
    actions$ = hot('a', { a: new CustomSizeAdded(sizes, '1', '7') });
    const subject = TestBed.inject(OrchestrationEffects);
    expect(subject.customSizeAdded$).toBeObservable(hot('a', { a: new TakeoffSetCustomSize('7') }));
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

    it('should redirect to api error on takeoff api error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorTakeoff = new ApiErrorTakeoff('any');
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
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Takeoff"}' }) })
      );
    });
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  describe('graphicalQuantityChanged$', () => {
    it('should calculate total price and labor for the selected line item when the quantity is changed and estimate has drawings', () => {
      const priceLaborService = TestBed.inject(PriceLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceLaborService.calculateTotalPriceLabor = jasmine
        .createSpy('calculateTotalPriceLabor')
        .and.returnValue(of(response));
      lineItemFacade.selectedLineItem$ = of(<EstimateLineItem>{
        unitPrice: 10,
        labor: 20,
        priceQuantity: 5,
        quantity: 3,
        isAssembly: false,
      });
      drawingsFacade.allDrawings$ = of([
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      licenseFacade.featureServerSideCalculations$ = of(true);

      actions$ = hot('a', { a: EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }) });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.graphicalQuantityChanged$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: response }) })
      );

      expect(priceLaborService.calculateTotalPriceLabor).toHaveBeenCalled();
    });

    it('should not calculate total price and labor if ServerSideCalculationsFeatureFlag is off', () => {
      const priceLaborService = TestBed.inject(PriceLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceLaborService.calculateTotalPriceLabor = jasmine
        .createSpy('calculateTotalPriceLabor')
        .and.returnValue(of(response));
      lineItemFacade.selectedLineItem$ = of(<EstimateLineItem>{
        unitPrice: 10,
        labor: 20,
        quantity: 3,
        priceQuantity: 5,
        isAssembly: false,
      });
      drawingsFacade.allDrawings$ = of([
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      licenseFacade.featureServerSideCalculations$ = of(false);

      actions$ = hot('a', { a: EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }) });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.graphicalQuantityChanged$.subscribe();
      getTestScheduler().flush();

      expect(priceLaborService.calculateTotalPriceLabor).not.toHaveBeenCalled();
    });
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

  it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Item Success', () => {
    const estimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      wbsMetadata: {
        workBreakdown1: {
          nodeId: 'nodeId',
          forestId: 'forestId',
          treeId: 'treeId',
        },
      },
    };

    actions$ = hot('a', {
      a: EstimateTakeoffActions.createLineItemSuccess({
        item: estimateLineItem,
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.createLineItemSuccess$).toBeObservable(
      hot('a', { a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: estimateLineItem }) })
    );
  });

  it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Item Success', () => {
    const assemblyLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      isAssembly: true,
      children: [
        {
          id: '1',
        },
        {
          id: '2',
        },
      ],
      wbsMetadata: {
        workBreakdown1: {
          nodeId: 'nodeId',
          forestId: 'forestId',
          treeId: 'treeId',
        },
      },
    };

    actions$ = hot('a', {
      a: EstimateTakeoffActions.createAssemblySuccess({
        assembly: assemblyLineItem,
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.createAssemblySuccess$).toBeObservable(
      hot('a', { a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: assemblyLineItem }) })
    );
  });

  describe('generateAutoFittingsWithLineItems$', () => {
    it('should dispatch getConnectorPoints action', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      actions$ = hot('a', {
        a: EstimateTakeoffActions.generateAutoFittingsWithLineItems({
          estimateLineItem: estimateLineItem,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const emits = [];
      effect.generateAutoFittingsWithLineItems$.subscribe((result) => emits.push(result));

      expect(effect.generateAutoFittingsWithLineItems$).toBeObservable(
        cold('b', { b: AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: estimateLineItem }) })
      );
    });
  });

  describe('createLineItemsWithAutomaticFittings$', () => {
    it('should dispatch createLineItems action with the estimate line item and the auto fittings items', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureDevAddTakeoffSaga$').and.returnValue(of(false));
      spyOnProperty(licenseFacade, 'featureDevRefactorTakeoff$').and.returnValue(of(false));

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotationGroup = {
        id: '1',
        annotations: [{ id: '244', type: 'circle' }],
      } as AnnotationsState['currentAnnotation'];
      annotationsFacade.currentAnnotation$ = of(currentAnnotationGroup);

      const estimateLineItem: EstimateLineItem = <any>{ id: '1234' };
      const automaticFittings: EstimateLineItem[] = [
        <any>{ itemDescription: 'Bend 1' },
        <any>{ itemDescription: 'Bend 2' },
      ];
      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.createLineItemsWithAutomaticFittings$).toBeObservable(
        cold('b', {
          b: EstimateTakeoffActions.createLineItems({ lineItems: [estimateLineItem, ...automaticFittings] }),
        })
      );
    });

    it('should dispatch saveTakeoff action with the automatic fittings lineItems and the annotationGroup', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureDevAddTakeoffSaga$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureDevRefactorTakeoff$').and.returnValue(of(false));

      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotationGroup = {
        id: '1',
        annotations: [{ id: '111', type: 'circle' }],
      } as AnnotationsState['currentAnnotation'];
      annotationsFacade.currentAnnotation$ = of(currentAnnotationGroup);

      const estimateLineItem: EstimateLineItem = <any>{ id: '1234' };
      const automaticFittings: EstimateLineItem[] = [
        <any>{ itemDescription: 'Bend 1' },
        <any>{ itemDescription: 'Bend 2' },
      ];
      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.createLineItemsWithAutomaticFittings$).toBeObservable(
        cold('b', {
          b: TakeoffOrchestratorActions.saveTakeoff({
            lineItems: [estimateLineItem, ...automaticFittings],
            annotationGroup: currentAnnotationGroup,
          }),
        })
      );
    });
  });

  it('should dispatch [Wbs] Set Last Used WorkBreakdowns and [GraphicalTakeoff] Save Annotations on [EstimateTakeoff] Create Line Items Success', () => {
    const estimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      workBreakdown1: 'Level x',
      wbsMetadata: {
        workBreakdown1: {
          nodeId: 'nodeId',
          forestId: 'forestId',
          treeId: 'treeId',
        },
      },
    };

    actions$ = hot('a', {
      a: EstimateTakeoffActions.createLineItemsSuccess({
        lineItems: [estimateLineItem, <any>{}],
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.createLineItemsSuccess$).toBeObservable(
      hot('(ab)', {
        a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: estimateLineItem }),
        b: GraphicalTakeoffActions.saveAnnotations(),
      })
    );
  });

  describe('updateLineItemAnnotationGroup$', () => {
    it('should dispatch updateLineItemAnnotationGroup action with the annotation details', () => {
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;

      const annotationDetails = {
        annotationGroup: annotationGroup,
        countedCount: 5,
        countedLength: 2,
      };

      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.updateLineItemAnnotationGroup$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.updateLineItemAnnotationGroup({
            annotationGroup: annotationDetails.annotationGroup,
            count: annotationDetails.countedCount,
            length: annotationDetails.countedLength,
          }),
        })
      );
    });
  });

  it('should dispatch [AutomaticFittings] Clear Nodes action on [Drawings] Clear Drawings action', () => {
    actions$ = hot('a', {
      a: new DrawingsActions.ClearDrawings(),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.clearNodesFromNodeSolver$).toBeObservable(hot('a', { a: AutomaticFittingsActions.clearNodes() }));
  });

  describe('SAGA Takeoff flow', () => {
    it('should return saveLineItemsBySagaSuccess, saveAnnotationGroupBySagaSuccess and setLastUsedWorkBreakdowns on takeoffCreated', () => {
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;
      const estimateLineItem = {
        id: '221',
      } as EstimateLineItem;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffCreated({
          takeoffInformation: { estimateLineItems: [estimateLineItem], annotationGroup: annotationGroup },
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.takeoffWithSagaCreated$).toBeObservable(
        cold('(abc)', {
          a: EstimateTakeoffActions.saveLineItemsBySagaSuccess({
            lineItems: [estimateLineItem],
          }),
          b: AnnotationsActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
          c: WbsActions.setLastUsedWorkBreakdowns({
            estimateLineItem: estimateLineItem,
          }),
        })
      );
    });

    it('should return saveTakeoffBySagaCompleted on saveAnnotationGroupBySagaSuccess', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(true);
      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;

      actions$ = hot('a', {
        a: AnnotationsActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.saveAnnotationGroupBySagaSuccess$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.saveTakeoffBySagaCompleted(),
        })
      );
    });

    it('should return setIsLineItemDescriptionUniqueError and saveAnnotationsFailure on takeoffError when descriptionNotUniqueError is true', () => {
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffError({
          takeoffErrorInformation: { descriptionNotUniqueError: true },
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.takeoffWithSagaError$).toBeObservable(
        cold('(ab)', {
          a: EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }),
          b: GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
        })
      );
    });

    [
      { descriptionNotUniqueError: false },
      { descriptionNotUniqueError: null },
      { descriptionNotUniqueError: undefined },
      null,
      undefined,
    ].forEach((takeoffErrorInformation) => {
      it('should return saveTakeoffBySagaError and saveAnnotationsFailure on takeoffError when descriptionNotUniqueError is false/undefined', () => {
        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.takeoffError({
            takeoffErrorInformation: takeoffErrorInformation,
          }),
        });

        const effect = TestBed.inject(OrchestrationEffects);

        expect(effect.takeoffWithSagaError$).toBeObservable(
          cold('(ab)', {
            a: EstimateTakeoffActions.saveTakeoffBySagaError(),
            b: GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
          })
        );
      });
    });
  });

  it('should return unlinkAnnotationSuccess with the unlinkTakeoffIds list on unlinkLineItemAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    const estimateLineItemId = 'estimateLineItemId';
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
        unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.unlinkAnnotation$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.unlinkAnnotationSuccess({
          unlinkTakeoffIds: [
            {
              takeoffId: estimateLineItemId,
            },
          ],
        }),
      })
    );
  });

  it('should return unlinkLineItemAnnotationCompleted on unlinkAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: AnnotationsActions.unlinkAnnotationSuccess({ unlinkTakeoffIds: [] }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.unlinkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted(),
      })
    );
  });

  it('should return AnnotationsActions.deleteTakeoffSuccess when annotationGroupId is set on action payload for TakeoffOrchestratorActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    const deletedAnnotationGroupId = 'testid1';
    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.deleteTakeoff$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      })
    );
  });

  it('should return TakeoffOrchestratorActions.deleteTakeoffCompleted() when annotationGroupId is not set on action payload for TakeoffOrchestratorActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupId: null },
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.deleteTakeoff$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffCompleted(),
      })
    );
  });

  it('should return TakeoffOrchestratorActions.deleteTakeoffCompleted on AnnotationsActions.deleteTakeoffSuccess', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(true));

    const deletedAnnotationGroupId = 'testid1';
    actions$ = hot('a', {
      a: AnnotationsActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.deleteTakeoffCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffCompleted(),
      })
    );
  });

  it('should return linkAnnotationSuccess with annotationGroup on linkLineItemAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    actions$ = hot('a', {
      a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
        linkInformation: {
          success: true,
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annoationGroupId',
        },
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);
    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';

    expect(effect.linkAnnotation$).toBeObservable(
      hot('a', {
        a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId),
      })
    );
  });

  it('should return linkLineItemAnnotationCompleted on linkAnnotationSuccess when isLinkUnlinkAnnotationEnabled is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(true));

    const estimateLineItemId = 'estimateLineItemId';
    const annotationGroupId = 'annoationGroupId';
    actions$ = hot('a', {
      a: AnnotationsActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.linkLineItemAnnotationCompleted$).toBeObservable(
      hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationCompleted(),
      })
    );
  });

  describe('getRootFoldersFailure$', () => {
    it('should call the toastService error', () => {
      actions$ = hot('-a', {
        a: AssembliesActions.getRootFoldersFailure({
          error: 'error',
        }),
      });
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const effect = TestBed.inject(OrchestrationEffects);

      effect.getRootFoldersFailure$.subscribe();
      getTestScheduler().flush();

      expect(toastService.error).toHaveBeenCalledWith('', 'toastError', 5000, [
        'en.takeoff.assemblyLibraryUnavailable',
      ]);
    });
  });
});
