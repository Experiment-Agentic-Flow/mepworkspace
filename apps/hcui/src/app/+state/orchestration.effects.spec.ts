import { Router } from '@angular/router';
import { TestBed, inject } from '@angular/core/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { LicenseFacade, RestLicenseService } from '@hcworkspace/shared/mep-license/data-access';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from '@hcworkspace/hcui/old-takeoff/data-access';
import { CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as DrawingsActions from '@hcworkspace/shared/drawings/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  ApplyPricingUpdateSuccess,
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/summary/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade, TokenRefreshSuccess } from '@hcworkspace/shared/mep-authenticate/data-access';
import {
  Catalog,
  DiscriminatorIndustry,
  EstimateLineItem,
  LaborUnits,
  Tier,
  WorkBreakdownTree,
} from '@hcworkspace/data-models/estimate-models';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import { MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/shared/content-providers/building-data/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as LayersActions from '@hcworkspace/shared/layers/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimates/data-access';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import * as GraphicalTakeoffActions from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const estimateTakeoffFacadeStub = <any>{
      get estimateItemToCreate$() {
        return EMPTY;
      },
    };

    const sharedLayerStateServiceStub = <any>{
      featureLayers$: of(true),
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

    const licenseServiceStub = MockService(RestLicenseService, {
      updateAccessToken() {
        return of();
      },
    });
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
        { provide: SharedLayerStateService, useFactory: () => sharedLayerStateServiceStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: PriceLaborService, useFactory: () => priceLaborServiceStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: BuildingDataSearchService, useFactory: () => buildingDataSearchServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: RestLicenseService, useFactory: () => licenseServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => hcuiEstimatesFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToProjectEstimates$', () => {
    it('should redirect to ./estimates/{id} when the createProjectSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const projectCreated: any = ProjectsActions.createProjectSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToProjectEstimates$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['./estimates/test'], { state: { waitForResolver: false } });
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
      estimatesFacade.pendingEstimate$ = of(<any>{projectId: null});
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Create);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess(
          {id: 'test', name: 'test', rootId: 'test'}
        ),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('(abc)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <any>{projectId: 'test'} }),
          c: WbsActions.resetUsedWorkBreakdowns()
        })
      );
    });
  });

  describe('editEstimateWhenNewProjectWasCreated$', () => {
    it('should dispatch an editEstimate action when createProjectFromEstimateCreationSuccess is dispatched and mode is edit', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.pendingEstimate$ = of(<any>{projectId: null});
      estimatesFacade.pendingEstimateMode$ = of(PendingEstimateMode.Edit);

      actions$ = hot('a', {
        a: HcuiProjectsActions.createProjectFromEstimateCreationSuccess(
          {id: 'test', name: 'test', rootId: 'test'}
        ),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.editEstimateWhenNewProjectWasCreated$).toBeObservable(
        hot('a', {
          a: EstimateActions.editEstimate({estimate: <any>{projectId: 'test'}})
        })
      );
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
        priceLaborUnit: 5,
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
        priceLaborUnit: 5,
        quantity: 3,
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

  describe('updateLicenseAccessToken$', () => {
    it('should update the license access token when a token refresh occurs', () => {
      const licenseService = TestBed.inject(RestLicenseService);
      licenseService.updateAccessToken = jasmine.createSpy('updateAccessToken').and.returnValue(of());

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ id: 'license-id' });
      licenseFacade.loaded$ = of(true);

      const actionsSource$ = new ReplaySubject(1);
      actionsSource$.next(
        new TokenRefreshSuccess({
          refreshedToken: <any>{ accessToken: 'refreshed-access-token' },
          expiredToken: <any>{ accessToken: 'old-access-token' },
        })
      );
      actions$ = actionsSource$.asObservable();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.updateLicenseAccessToken$.subscribe();

      expect(licenseService.updateAccessToken).toHaveBeenCalledWith('old-access-token');
    });

    it('should NOT attempt to update the license access token when a token refresh occurs and no license has been checked out', () => {
      const licenseService = TestBed.inject(RestLicenseService);
      licenseService.updateAccessToken = jasmine.createSpy('updateAccessToken').and.returnValue(of());

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ id: 'license-id' });
      licenseFacade.loaded$ = of(false);

      const actionsSource$ = new ReplaySubject(1);
      actionsSource$.next(
        new TokenRefreshSuccess({
          refreshedToken: <any>{ accessToken: 'refreshed-access-token' },
          expiredToken: <any>{ accessToken: 'old-access-token' },
        })
      );
      actions$ = actionsSource$.asObservable();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.updateLicenseAccessToken$.subscribe();

      expect(licenseService.updateAccessToken).not.toHaveBeenCalled();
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
    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', { a: EstimateActions.selectEstimate({ id: 'some-id' }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimateActions.createEstimateSuccess}`, () => {
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{} }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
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

  describe('buildLineItemAndAutomaticFittings$', () => {
    it('should dispatch generateAutomaticFittings action with an estimate line item without wbs information', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      actions$ = hot('a', {
        a: EstimateTakeoffActions.buildLineItemWithAutomaticFittings({
          estimateLineItem: estimateLineItem,
          wbsNodes: [],
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const emits = [];
      effect.buildLineItemAndAutomaticFittings$.subscribe((result) => emits.push(result));

      expect(effect.buildLineItemAndAutomaticFittings$).toBeObservable(
        cold('b', { b: GraphicalTakeoffActions.generateAutomaticFittings({ estimateLineItem: estimateLineItem }) })
      );
    });

    it('should set wbs information for Base WBS on the estimate line item and dispatch generateAutomaticFittings action', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      const workBreakdown = <any>{
        id: '11',
        nodeName: 'node11_test',
        treeId: 'tr11',
        treeName: 'Work Breakdown',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown];

      actions$ = hot('a', {
        a: EstimateTakeoffActions.buildLineItemWithAutomaticFittings({
          estimateLineItem: estimateLineItem,
          wbsNodes: wbsNodes,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: false,
        workBreakdown1: workBreakdown.nodeName,
        wbsMetadata: {
          workBreakdown1: {
            nodeId: workBreakdown.id,
            forestId: workBreakdown.forestId,
            treeId: workBreakdown.treeId,
          },
        },
      };

      expect(effect.buildLineItemAndAutomaticFittings$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.generateAutomaticFittings({ estimateLineItem: expectedEstimateLineItem }),
        })
      );
    });

    it('should set wbs information for PRO WBS on the estimate line item and dispatch generateAutomaticFittings action', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown2, workBreakdown3];

      actions$ = hot('a', {
        a: EstimateTakeoffActions.buildLineItemWithAutomaticFittings({
          estimateLineItem: estimateLineItem,
          wbsNodes: wbsNodes,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: false,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      expect(effect.buildLineItemAndAutomaticFittings$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.generateAutomaticFittings({ estimateLineItem: expectedEstimateLineItem }),
        })
      );
    });

    it('should set wbs information for assemblies items on the estimate line item and dispatch generateAutomaticFittings action', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: true, children: [{ id: '11' }] };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const workBreakdown4 = <any>{
        id: '14',
        nodeName: 'node14_test',
        treeId: 'tr14',
        treeName: 'WorkBreakdown4',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown3, workBreakdown4];

      actions$ = hot('a', {
        a: EstimateTakeoffActions.buildLineItemWithAutomaticFittings({
          estimateLineItem: estimateLineItem,
          wbsNodes: wbsNodes,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: true,
        children: [
          {
            id: estimateLineItem.children[0].id,
            workBreakdown3: workBreakdown3.nodeName,
            workBreakdown4: workBreakdown4.nodeName,
            wbsMetadata: {
              workBreakdown3: {
                nodeId: workBreakdown3.id,
                forestId: workBreakdown3.forestId,
                treeId: workBreakdown3.treeId,
              },
              workBreakdown4: {
                nodeId: workBreakdown4.id,
                forestId: workBreakdown4.forestId,
                treeId: workBreakdown4.treeId,
              },
            },
          },
        ],
        workBreakdown3: workBreakdown3.nodeName,
        workBreakdown4: workBreakdown4.nodeName,
        wbsMetadata: {
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
          workBreakdown4: {
            nodeId: workBreakdown4.id,
            forestId: workBreakdown4.forestId,
            treeId: workBreakdown4.treeId,
          },
        },
      };

      expect(effect.buildLineItemAndAutomaticFittings$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.generateAutomaticFittings({ estimateLineItem: expectedEstimateLineItem }),
        })
      );
    });

    it('should not set wbs information for assemblies items when children array is undefined', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem = <any>{ id: '1234', isAssembly: true };
      const workBreakdown4 = <any>{
        id: '14',
        nodeName: 'node14_test',
        treeId: 'tr14',
        treeName: 'WorkBreakdown4',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown4];

      actions$ = hot('a', {
        a: EstimateTakeoffActions.buildLineItemWithAutomaticFittings({
          estimateLineItem: estimateLineItem,
          wbsNodes: wbsNodes,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);
      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: true,
        workBreakdown4: workBreakdown4.nodeName,
        wbsMetadata: {
          workBreakdown4: {
            nodeId: workBreakdown4.id,
            forestId: workBreakdown4.forestId,
            treeId: workBreakdown4.treeId,
          },
        },
      };

      expect(effect.buildLineItemAndAutomaticFittings$).toBeObservable(
        cold('b', {
          b: GraphicalTakeoffActions.generateAutomaticFittings({ estimateLineItem: expectedEstimateLineItem }),
        })
      );
    });
  });

  describe('createLineItemsWithAutomaticFittings$', () => {
    it('should dispatch createLineItems action with the estimate line item and the auto fittings items', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureAutomaticFittings$').and.returnValue(of(true));

      const estimateLineItem: EstimateLineItem = <any>{ id: '1234' };
      const automaticFittings: EstimateLineItem[] = [
        <any>{ itemDescription: 'Bend 1' },
        <any>{ itemDescription: 'Bend 2' },
      ];
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.generateAutomaticFittingsSuccess({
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
  });

  it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Items Success', () => {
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
      hot('a', { a: WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: estimateLineItem }) })
    );
  });
});
