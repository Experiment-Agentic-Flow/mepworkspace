import { Router } from '@angular/router';
import { TestBed, inject } from '@angular/core/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import {
  EstimateSelected,
  EstimateCreated,
  LoadEstimate,
  ApiErrorEstimates,
  EstimateDuplicated,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded,
  EstimatesFacade,
  LoadFinalPricingError,
  Estimate,
} from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorCloseout, CloseoutService, LoadTotalLabor } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateViewModel, DuplicateEstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from '@hcworkspace/hcui/old-takeoff/data-access';
import { CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import { ROUTER_NAVIGATED, ROUTER_NAVIGATION, ROUTER_REQUEST } from '@ngrx/router-store';
import * as ContentSearchActions from '@hcworkspace/shared/content-search/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateTakeoffFacade, PriceAndLaborService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  ApplyPricingUpdateSuccess,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/summary/data-access';
import { DrawingsFacade, SelectDrawing } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { loadSites as PurchaseOrdersLoadSitesAction } from '@hcworkspace/hcui/purchase-orders/data-access';
import { loadSites as SitesLoadSitesAction } from '@hcworkspace/shared/sites/data-access';
import { loadContacts as PurchaseOrdersLoadContactsAction } from '@hcworkspace/hcui/purchase-orders/data-access';
import { loadPurchaseOrders as ProcurementListLoadPurchaseOrdersAction } from '@hcworkspace/hcui/procurement-lists/data-access';
import { loadPurchaseOrders as PurchaseOrdersLoadPurchaseOrdersAction } from '@hcworkspace/hcui/purchase-orders/data-access';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const estimateTakeoffFacadeStub = <any>{
      get isEstimateTakeoffActivated$() {
        return EMPTY;
      },
    };

    const closeoutServiceStub: CloseoutService = <any>{
      getFinalPricing: () => {},
    };

    const estimateFacadeStub: EstimatesFacade = <any>{
      setFinalPricingCheckInProgress: () => {},
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      selectedDrawing$: of(),
      allDrawings$: of([]),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const priceAndLaborServiceStub = <any>{
      calculateTotalPriceLabor(price: number, labor: number, quantity: number, priceLaborUnit: number) {},
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: CloseoutService, useFactory: () => closeoutServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: PriceAndLaborService, useFactory: () => priceAndLaborServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToEstimateSetup$', () => {
    it('should redirect to estimate-setup/drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateCreated: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to estimate-setup/drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const model = new EstimateViewModel('test');
      const duplicateModel = new DuplicateEstimateViewModel('test', 'user', 'en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const model = new EstimateViewModel('test');

      const duplicateModel = new DuplicateEstimateViewModel('test', 'user', 'en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });
  });

  describe('navigateFromEstimateSelectedToDrawings$', () => {
    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });

    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });
  });

  it('should disptach an action to load the specified estimate after a price update has successfully been applied', () => {
    actions$ = hot('a', { a: new ApplyPricingUpdateSuccess('estimate-id') });
    const subject = TestBed.inject(OrchestrationEffects);
    expect(subject.priceUpdateApplied$).toBeObservable(hot('a', { a: new LoadEstimate('estimate-id') }));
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

      const apiError: ApiErrorEstimates = new ApiErrorEstimates('any');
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
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Estimates"}' }) })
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

  it('should select a drawing if none is selected on navigation to /graphical-takeoff', () => {
    const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
      { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
      { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
    ]);
    drawingsFacade.selectedDrawing$ = of(null);
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATED,
      payload: {
        routerState: {
          url: '/graphical-takeoff',
        },
      },
    };

    actions$ = hot('a', { a: routerNavigatedAction });

    expect(subject.selectDrawingGraphicalTakeoff$).toBeObservable(hot('a', { a: new SelectDrawing('id1') }));
  });

  it('should not select a drawing if one is already selected on navigation to /graphical-takeoff', () => {
    const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
      { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
      { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
    ]);
    drawingsFacade.selectedDrawing$ = of({ id: 'id1' });

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATED,
      payload: {
        routerState: {
          url: '/graphical-takeoff',
        },
      },
    };

    actions$ = hot('a', { a: routerNavigatedAction });

    expect(subject.selectDrawingGraphicalTakeoff$).toBeObservable(hot('-'));
  });

  it('should not select a drawing if the list of drawings is empty on navigation to /graphical-takeoff', () => {
    const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([]);
    drawingsFacade.selectedDrawing$ = of({ id: 'id1' });

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATED,
      payload: {
        routerState: {
          url: '/graphical-takeoff',
        },
      },
    };

    actions$ = hot('a', { a: routerNavigatedAction });

    expect(subject.selectDrawingGraphicalTakeoff$).toBeObservable(hot('-'));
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

  it('should  not be starts with /estimate-takeoff to dispatch  ContentSearchActions.cancelSearch  on ROUTER_NAVIGATED action', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOnProperty(estimateTakeoffFacade, 'isEstimateTakeoffActivated$').and.returnValue(of(true));

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATED,
      payload: {
        routerState: {
          url: '/not/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.clearSearchContent$).toBeObservable(hot('a', { a: ContentSearchActions.cancelSearch() }));
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  it('should dispatch [Sites] loadSites action on [PurchaseOrders] loadSites action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: PurchaseOrdersLoadSitesAction() });

    expect(subject.loadSites$).toBeObservable(hot('a', { a: SitesLoadSitesAction() }));
  });

  it('should dispatch [PurchaseOrders] loadPurchaseOrders action on [ProcurementList] loadPurchaseOrders action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: ProcurementListLoadPurchaseOrdersAction() });

    expect(subject.loadPurchaseOrdersForProcurementLists$).toBeObservable(
      hot('a', { a: PurchaseOrdersLoadPurchaseOrdersAction() })
    );
  });

  it('should dispatch [Contacts] loadContacts action on [PurchaseOrders] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: PurchaseOrdersLoadContactsAction() });

    expect(subject.loadContactsForPurchaseOrders$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  describe('loadFinalPricing', () => {
    it('should return EstimateFinalPricingLoaded action with true when the footerProjectTotal is > 0', () => {
      const data = { footerProjectTotal: 100 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(true, estimateId) })
      );
    });

    it('should return EstimateFinalPricingLoaded action action with false when the footerProjectTotal is 0', () => {
      const data = { footerProjectTotal: 0 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(false, estimateId) })
      );
    });

    it('should emit a LoadFinalPricingError action when there was an error on loading final pricing', () => {
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('#', {}, 'error!'));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new LoadFinalPricingError('error!', 'estimateId') })
      );
    });

    it('should invoke setFinalPricingCheckInProgress when final price loaded', () => {
      const data = { footerProjectTotal: 100 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateFacade = TestBed.inject(EstimatesFacade);
      const setFinalPricingCheckInProgressSpy = spyOn(estimateFacade, 'setFinalPricingCheckInProgress');

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(true, estimateId) })
      );
      expect(setFinalPricingCheckInProgressSpy).toHaveBeenCalled();
    });
  });

  describe('hideTakeoffItemSliderAndTakeoffButton$', () => {
    using
      .cases('/estimate-takeoff/search', '/graphical-takeoff')
      .it(
        'should dispatch clearSelectedLineItem, toggleAddTakeoffItemSlider and clearSearchResultsKeys when navigating to',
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
          expect(subject.hideTakeoffItemSliderAndTakeoffButton$).toBeObservable(
            hot('-(abc)', {
              a: EstimateTakeoffActions.clearSelectedLineItem(),
              b: EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: false }),
              c: ContentSearchActions.clearSearchResultsKeys(),
            })
          );
        }
      );
  });

  describe('clearSearchResultsKeys$', () => {
    it('should dispatch clearSearchResultsKeys on createLineItemSuccess action', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      const estimateLineItem: EstimateLineItem = <any>{};

      actions$ = hot('a', { a: EstimateTakeoffActions.createLineItemSuccess({ item: estimateLineItem }) });

      expect(subject.clearSearchResultsKeys$).toBeObservable(
        hot('a', { a: ContentSearchActions.clearSearchResultsKeys() })
      );
    });
  });

  describe('graphicalQuantityChanged$', () => {
    it('should calculate total price and labor for the selected line item when the quantity is changed and estimate has drawings', () => {
      const priceAndLaborService = TestBed.inject(PriceAndLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceAndLaborService.calculateTotalPriceLabor = jasmine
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

      expect(priceAndLaborService.calculateTotalPriceLabor).toHaveBeenCalledWith(10, 20, 3, 5);
    });

    it('should not calculate total price and labor if ServerSideCalculationsFeatureFlag is off', () => {
      const priceAndLaborService = TestBed.inject(PriceAndLaborService);
      const lineItemFacade = TestBed.inject(EstimateTakeoffFacade);
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const response = { totalPrice: 10, totalLabor: 20 };
      priceAndLaborService.calculateTotalPriceLabor = jasmine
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

      expect(priceAndLaborService.calculateTotalPriceLabor).not.toHaveBeenCalled();
    });
  });
});
