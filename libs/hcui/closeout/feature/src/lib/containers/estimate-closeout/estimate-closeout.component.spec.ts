import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, BreakdownsPayload, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { EMPTY, NEVER, of, Subject } from 'rxjs';
import { cloneDeep } from 'lodash';

import { EstimateCloseoutComponent } from './estimate-closeout.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockDirective, MockService } from 'ng-mocks';
import { NavigationEnd, Router } from '@angular/router';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimateExportApi } from '@hcworkspace/hcui/estimate-export/api';
class MockEstimatesApi {
  selectedEstimate = jest.fn();
  currency$ = EMPTY;
}
describe('EstimateCloseoutComponent', () => {
  let component: EstimateCloseoutComponent;
  let fixture: ComponentFixture<EstimateCloseoutComponent>;
  let closeoutFacade: CloseoutFacade;
  let reportsApi: ReportsApi;
  let aptrinsicService: AptrinsicService;
  let router: Router;
  let routerEvents: Subject<NavigationEnd>;
  let estimatesApi: MockEstimatesApi;
  let hcuiEstimateExportApi: HcuiEstimateExportApi;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);
    spyOnAllFunctions(closeoutFacade);
    closeoutFacade.lineItemTotalLaborAndTotalPrice$ = NEVER;
    closeoutFacade.lineItemBreakdowns$ = NEVER;
    closeoutFacade.finalPricing$ = NEVER;
    closeoutFacade.loadedFinalPricing = signal(NEVER);

    reportsApi = MockService(ReportsApi, {
      setCloseoutFinalPrice: jest.fn(),
    });
    spyOnAllFunctions(reportsApi);

    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    aptrinsicService = MockService(AptrinsicService);
    spyOnAllFunctions(aptrinsicService);

    hcuiEstimateExportApi = MockService(HcuiEstimateExportApi, {
      exportEstimate: jest.fn(),
    });

    routerEvents = new Subject<NavigationEnd>();
    router = MockService(Router, {
      events: routerEvents.asObservable(),
      navigateByUrl: jest.fn(),
    });
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutComponent, MockDirective(SpinnerDirective)],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: EstimatesApi, useClass: MockEstimatesApi },
        { provide: HcuiEstimateExportApi, useValue: hcuiEstimateExportApi },
        { provide: AptrinsicService, useValue: aptrinsicService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: ReportsApi, useValue: reportsApi },
        { provide: Router, useValue: router },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    estimatesApi = TestBed.inject(EstimatesApi) as unknown as MockEstimatesApi;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function initComponent() {
    fixture = TestBed.createComponent(EstimateCloseoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should set isOnFinalPricing to true if route contains final-pricing ', () => {
    initComponent();

    const navEventOtherUrl = new NavigationEnd(1, '/other-url', '/other-url');
    routerEvents.next(navEventOtherUrl);

    expect(component.isOnFinalPricing).toBe(false);

    const navEventFinalPricingUrl = new NavigationEnd(1, '/final-pricing', '/final-pricing');
    routerEvents.next(navEventFinalPricingUrl);

    expect(component.isOnFinalPricing).toBe(true);
  });

  it('should get finalPricingPayloadModel', () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    closeoutFacade.finalPricing$ = of(model);

    initComponent();

    expect(component.finalPricingPayloadModel).toEqual(cloneDeep(model));
  });

  it('should set selectedEstimate', () => {
    const estimate = { id: 'id' } as Estimate;
    estimatesApi.selectedEstimate.mockReturnValue(estimate);

    initComponent();

    expect(component.selectedEstimate).toEqual(estimate);
  });

  it('should update finalPricingState on constructor', async () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    closeoutFacade.finalPricing$ = of(model);

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    await fixture.whenStable(); // Wait for async updates if needed

    expect(component.finalPricingPayloadModel).toEqual(cloneDeep(model));
    expect(component.finalPricingState).toEqual(model);
  });

  it('exportEstimate method from CloseoutStateService service should be called on exportButton button click', () => {
    estimatesApi.selectedEstimate.mockReturnValue({ id: '1' } as Estimate);
    initComponent();

    component.exportEstimate();

    expect(hcuiEstimateExportApi.exportEstimate).toHaveBeenCalled();
  });

  it('should call aptrinsicHandleDataChange and updateTotals on onDataChange', () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    initComponent();
    component.finalPricingPayloadModel = model;

    const aptrinsicSpy = jest.spyOn(component, 'aptriniscHandleDataChange').mockImplementation(() => {});
    fixture.detectChanges();

    component.onDataChange(null);

    expect(aptrinsicSpy).toHaveBeenCalledWith(null);
    expect(closeoutFacade.updateTotalsUsingLineItemData).toHaveBeenCalledWith(model);
  });

  it('should select element onFocusInAction', () => {
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    initComponent();

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  describe('aptriniscHandleDataChange', () => {
    it('should set changed to false if previousValue is 0', () => {
      initComponent();
      const model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 0 };
      component.aptriniscHandleDataChange(testObj);
      const args = (aptrinsicService.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if previousValue is 1', () => {
      initComponent();
      const model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      component.aptriniscHandleDataChange(testObj);
      const args = (aptrinsicService.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerOverhead if changed', () => {
      initComponent();
      const model = { id: '1', footerOverhead: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerOverhead: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      component.aptriniscHandleDataChange(testObj);
      const args = (aptrinsicService.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerMarkup if changed', () => {
      initComponent();

      const model = { id: '1', footerMarkup: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerMarkup: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      component.aptriniscHandleDataChange(testObj);
      const args = (aptrinsicService.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });
  });

  it('ngOnDestroy() should call resetFinalPricing', () => {
    initComponent();

    component.ngOnDestroy();

    expect(closeoutFacade.resetFinalPricing).toHaveBeenCalled();
  });

  it('closeout-wrapper should have hasBreadcrumbs class', () => {
    initComponent();
    const container = fixture.debugElement.query(By.css('.hasBreadcrumbs')).nativeElement as HTMLDivElement;

    expect(container).toBeDefined();
  });

  ['WorkBreakdown4', 'WorkBreakdown2'].forEach((element) => {
    it('should navigate to /quotation and setCloseoutFinalPrice into reports state on generateQuotation call', () => {
      const model = { id: '1', footerProjectTotal: 10 } as FinalPricingPayloadModel;
      closeoutFacade.finalPricing$ = of(model);
      const wbsCategory = element;
      initComponent();

      component.generateQuotation(wbsCategory);

      expect(router.navigate).toHaveBeenCalledWith(['/quotation'], { queryParams: { type: wbsCategory } });
      expect(reportsApi.setCloseoutFinalPrice).toHaveBeenCalledWith(10);
    });
  });

  it('supportedQuotationCategories should be initialized with WorkBreakdown4 and WorkBreakdown2 with corresponding productIds', () => {
    initComponent();

    expect(component.supportedQuotationCategories).toEqual([
      { wbsCategory: 'WorkBreakdown4', productId: 'finalPricingGenerateQuotationByAreaButton' },
      { wbsCategory: 'WorkBreakdown2', productId: 'finalPricingGenerateQuotationBySystemButton' },
    ]);
  });

  it('should set hideFooter to true if route contains quotes or cost-allocation', () => {
    initComponent();

    const navEventOtherUrl = new NavigationEnd(1, '/other-url', '/other-url');
    routerEvents.next(navEventOtherUrl);

    expect(component.hideFooter).toBe(false);

    const navEventQuotesUrl = new NavigationEnd(1, '/quotes', '/quotes');
    routerEvents.next(navEventQuotesUrl);

    expect(component.hideFooter).toBe(true);

    const navEventCostAllocationUrl = new NavigationEnd(1, '/cost-allocation', '/cost-allocation');
    routerEvents.next(navEventCostAllocationUrl);

    expect(component.hideFooter).toBe(true);

    const navEventBidBreakdownsUrl = new NavigationEnd(1, '/bid-breakdowns', '/bid-breakdowns');
    routerEvents.next(navEventBidBreakdownsUrl);

    expect(component.hideFooter).toBe(true);
  });
});
