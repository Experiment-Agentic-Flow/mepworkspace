import { Router } from '@angular/router';
import { TestBed, inject } from '@angular/core/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';
import { hot, getTestScheduler } from 'jasmine-marbles';
import { LicenseFacade, RestLicenseService } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateActions, Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from '@hcworkspace/hcui/old-takeoff/data-access';
import { CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import { ROUTER_NAVIGATED, ROUTER_NAVIGATION, ROUTER_REQUEST } from '@ngrx/router-store';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  ApplyPricingUpdateSuccess,
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/summary/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade, TokenRefreshSuccess } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, LaborUnits, Tier, WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import { MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/shared/content-providers/building-data/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { createProjectSuccess } from '@hcworkspace/hcui/projects/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as LayersActions from '@hcworkspace/shared/layers/data-access';
describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() { },
    };

    const estimateTakeoffFacadeStub = <any>{
      get isEstimateTakeoffActivated$() {
        return EMPTY;
      },
      get estimateItemToCreate$() {
        return EMPTY;
      },
    };

    const sharedLayerStateServiceStub = <any>{
      featureLayers$: of(true)
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      selectedDrawing$: of(),
      allDrawings$: of([]),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
      featureScheduleItems$: of(false),
      license$: EMPTY,
      loaded$: EMPTY,
      featureDrawingList$: of(false),
      featureProWBS$: of(false)
    };

    const priceLaborServiceStub = <any>{
      calculateTotalPriceLabor(payload: PriceLaborPayload) { },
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
      getRegionalWbsReferenceDataByTierAndIndustry() { },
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
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToEstimateSetup$', () => {
    it('should redirect to estimate-setup/drawings when the createEstimateSuccess action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      actions$ = hot('--a', { a: EstimateActions.createEstimateSuccess(<any>{}) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the createEstimateSuccess action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      actions$ = hot('--a', { a: EstimateActions.createEstimateSuccess(<any>{}) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to takeoff-options when the createEstimateSuccess action is dispatched and the drawingList feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDrawingList$ = of(true);

      actions$ = hot('--a', { a: EstimateActions.createEstimateSuccess(<any>{}) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['takeoff-options'], { state: { waitForResolver: false } });
    });
  });

  describe('navigateToProjectEstimates$', () => {
    it('should redirect to ./estimates/{id} when the createProjectSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const projectCreated: any = createProjectSuccess;
      projectCreated.payload = { id: "test" };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToProjectEstimates$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['./estimates/test'], { state: { waitForResolver: false } });
    });
  });

  describe('navigateFromSelectEstimateToDrawings$', () => {
    it('should redirect to drawings when the selectEstimate action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      actions$ = hot('--a', { a: EstimateActions.selectEstimate({ id: 'id' }) });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });

    it('should redirect to drawings when the selectEstimate action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      actions$ = hot('--a', { a: EstimateActions.selectEstimate({ id: 'id' }) });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });
  });

  it('should disptach an action to load the specified estimate after a price update has successfully been applied', () => {
    actions$ = hot('a', { a: new ApplyPricingUpdateSuccess('estimate-id') });
    const subject = TestBed.inject(OrchestrationEffects);
    expect(subject.priceUpdateApplied$).toBeObservable(hot('a', { a: EstimateActions.loadEstimate({ id: 'estimate-id' }) }));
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
        Object({ queryParams: Object({ errorMessage: '{"error":"estimate-id","type":"[Estimates] API Error Estimates"}' }) })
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

  it('should be starts with /estimate-takeoff to  dispatch setActivateTakeoff true on ROUTER_NAVIGATION action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATION,
      payload: {
        routerState: {
          url: '/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.activateEstimateTakeoff$).toBeObservable(
      hot('a', { a: EstimateTakeoffActions.setActivateTakeoff({ activated: true }) })
    );
  });

  it('should  not be starts with /estimate-takeoff to dispatch  setActivateTakeoff  false on ROUTER_REQUEST action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_REQUEST,
      payload: {
        routerState: {
          url: '/not/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.deactivateEstimateTakeoff$).toBeObservable(
      hot('a', { a: EstimateTakeoffActions.setActivateTakeoff({ activated: false }) })
    );
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  describe('hideOpenedSlidersAndTakeoffButton$', () => {
    using
      .cases(
        '/estimate-takeoff/audit-trail',
        '/estimate-takeoff/custom-item',
        '/estimate-takeoff/search',
        '/graphical-takeoff'
      )
      .it(
        'should dispatch clearSelectedLineItem, toggleAddTakeoffItemSlider, toggleManageWbsSlider when navigating to another page',
        (urlValue) => {
          const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
          const routerNavigatedAction = {
            type: ROUTER_NAVIGATED,
            payload: {
              routerState: {
                url: urlValue,
              },
            },
          };
          actions$ = hot('-a', { a: routerNavigatedAction });
          expect(subject.hideOpenedSlidersAndTakeoffButton$).toBeObservable(
            hot('-(abc)', {
              a: EstimateTakeoffActions.clearSelectedLineItem(),
              b: EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: false }),
              c: WbsActions.toggleManageWbsSlider({ isOpened: false }),
            })
          );
        }
      );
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
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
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
        a: EstimateActions.changeLaborUnits({ estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor }, oldLaborUnits: LaborUnits.TrimbleLabor }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      expect(subject.laborUnitsChanged$).toBeObservable(hot('a', { a: EstimateActions.changeLaborSavingStatus({ change: false }) }));
      expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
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
            featureScheduleItems: false,
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });

    it('should not change labor value if no line items available for an estimate', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate')
        .withArgs('testid', [Catalog.BuildingData])
        .and.returnValue(of(undefined));
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');
      const subject = TestBed.inject(OrchestrationEffects);

      actions$ = hot('a', {
        a: EstimateActions.changeLaborUnits({ estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor }, oldLaborUnits: LaborUnits.TrimbleLabor }),
      });

      expect(subject.laborUnitsChanged$).toBeObservable(hot('a', { a: EstimateActions.changeLaborSavingStatus({ change: false }) }));
      expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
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
        a: EstimateActions.changeLaborUnits({ estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor }, oldLaborUnits: LaborUnits.TrimbleLabor }),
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
            featureScheduleItems: false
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
        a: EstimateActions.changeLaborUnits({ estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor }, oldLaborUnits: LaborUnits.TrimbleLabor }),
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
            featureScheduleItems: false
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
        a: EstimateActions.changeLaborUnits({ estimate: <any>{ id: 'testid', laborUnits: LaborUnits.MCAALabor }, oldLaborUnits: LaborUnits.TrimbleLabor }),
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
            featureScheduleItems: false
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to update labor units');
    });
  });

  it('should dispatch [Wbs] Set Or Create WorkBreakdown action on [EstimateTakeoff] Cache Line Item To Create action', () => {
    const node: WbsNode = <any>{};
    const estimateLineItem: EstimateLineItem = <any>{ estimateId: '123', wbsMetadata: {} };

    actions$ = hot('a', {
      a: EstimateTakeoffActions.cacheLineItemToCreate({
        lineItem: estimateLineItem,
        node: node,
      }),
    });

    const effect = TestBed.inject(OrchestrationEffects);

    expect(effect.cacheLineItemToCreate$).toBeObservable(
      hot('a', { a: WbsActions.setOrCreateWorkBreakdown({ node: node }) })
    );
  });

  describe('populateAndCreateLineItem$', () => {
    it('should dispatch [EstimateTakeoff] Create Line Item action on [Wbs] Set Last User Wbs Node action', () => {
      const estimateLineItem: EstimateLineItem = <any>{};

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(estimateTakeoffFacade, 'estimateItemToCreate$').and.returnValue(of(estimateLineItem));

      actions$ = hot('a', {
        a: WbsActions.setLastUserWbsNode({
          node: null,
        }),
      });

      const effect = TestBed.inject(OrchestrationEffects);

      expect(effect.populateAndCreateLineItem$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.createLineItem({ item: estimateLineItem }) })
      );
    });

    using
      .cases(
        [
          true,
          [
            { id: '123', quantity: 3 },
            { id: '1234', quantity: 5 },
          ],
        ],
        [false, null]
      )
      .it(
        'should dispatch [EstimateTakeoff] Create Line Item action on [Wbs] Create Node Success action',
        (isAssembly, children) => {
          const node: WbsNode = { id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
          const estimateLineItem: EstimateLineItem = <any>{
            isAssembly: isAssembly,
            children: children,
            wbsMetadata: {},
          };

          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          spyOnProperty(estimateTakeoffFacade, 'estimateItemToCreate$').and.returnValue(of(estimateLineItem));

          actions$ = hot('a', {
            a: WbsActions.createNodeSuccess({
              node: node,
            }),
          });

          const effect = TestBed.inject(OrchestrationEffects);

          expect(effect.populateAndCreateLineItem$).toBeObservable(
            hot('a', { a: EstimateTakeoffActions.createLineItem({ item: estimateLineItem }) })
          );
          expect(estimateLineItem.wbsMetadata).not.toBeNull();
          expect(estimateLineItem.wbsMetadata['workBreakdown1']).toEqual({
            nodeId: node.id,
            forestId: node.forestId,
            treeId: node.treeId,
          });
        }
      );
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
        <Estimate>{
          workBreakdownTreeList: [],
          estimateid: 'estimateId',
        },
      ];

      const expectedEstimates = [
        <Estimate>{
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
      expect(subject.updateEstimates$).toBeObservable(hot('a', { a: EstimateActions.updateEstimates({ updatedEstimates: expectedEstimates }) }));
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
        <Estimate>{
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
      expect(subject.updateEstimates$).toBeObservable(hot('a', { a: EstimateActions.updateEstimates({ updatedEstimates: estimates }) }));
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

  it('should dispatch [Wbs] Set Last Used WorkBreakdowns on [EstimateTakeoff] Create Line Item Success when featureProWbs is true', () => {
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

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProWBS$ = of(true);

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
});
