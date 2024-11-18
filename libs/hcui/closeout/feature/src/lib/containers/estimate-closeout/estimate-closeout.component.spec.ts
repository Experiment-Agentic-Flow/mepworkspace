import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, BreakdownsPayload, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { cloneDeep } from 'lodash';

import { EstimateCloseoutComponent } from './estimate-closeout.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockDirective, MockService } from 'ng-mocks';
import { Router, Routes } from '@angular/router';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';

describe('EstimateCloseoutComponent', () => {
  let routes: Routes;
  const closeoutFacade: CloseoutFacade = <any>{
    loadEquipment() {},
    loadFinalPricingUsingLineItemData() {},
    loadGeneralExpense() {},
    loadLaborDetailFromLineItem() {},
    loadSub() {},
    loadTotalLabor() {},
    loadTotalLaborAndTotalPriceFromLineItem() {},
    loadTotalLaborUsingLineItemData() {},
    resetFinalPricing() {},
    updateTotals() {},
    loadBreakdownUsingLineItemData() {},
    updateTotalsUsingLineItemData() {},

    get lineItemTotalLaborAndTotalPrice$() {
      return of();
    },
    get lineItemBreakdowns$() {
      return of();
    },
    get labor$() {
      return of();
    },
    get breakdown$() {
      return of();
    },
    get finalPricing$() {
      return of();
    },
    get isBusy$() {
      return of();
    },
    get loadedFinalPricing$() {
      return of();
    },
  };

  const featureFlagsApiStub = <FeatureFlagsApi>{
    featureFlagData$: of({}),
  };

  const closeoutStateService = <any>{
    get selectedEstimateId$() {
      return of();
    },
    get currency$() {
      return of();
    },
    get selectedEstimate$() {
      return of();
    },
    exportEstimate() {},
  };

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},
  };

  let reportsApi: ReportsApi;

  @Component({ template: '' })
  class StubComponent {}

  beforeEach(async () => {
    routes = [{ path: 'estimate-closeout/final-pricing', component: StubComponent }];
    reportsApi = MockService(ReportsApi, {
      setCloseoutFinalPrice(finalPrice: number) {},
    });

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [EstimateCloseoutComponent, MockDirective(SpinnerDirective)],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: ReportsApi, useValue: reportsApi },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set isOnFinalPricing to true if route contains final-pricing ', async () => {
    const router: Router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    await router.navigate(['estimate-closeout/final-pricing']);
    expect(subject.isOnFinalPricing).toEqual(true);
  });

  it('should get finalPricingPayloadModel', () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    const changedModel = { id: '2', footerTax: 0, footerProjectTotal: 1 } as FinalPricingPayloadModel;
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;

    component.finalPricingPayloadModel = model;
    component.finalPricingPayloadModel = changedModel;
    expect(component.finalPricingPayloadModel).toEqual(changedModel);
  });

  it('should set selectedEstimate', () => {
    const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
    const estimate = { id: 'id' } as Estimate;
    spyOnProperty(closeoutStateService, 'selectedEstimate$').and.returnValue(of(estimate));

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedEstimate).toEqual(estimate);
  });

  it('should update finalPricingState on ngOnInit', () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'finalPricing$').and.returnValue(of(model));

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    component.finalPricingState = null;
    fixture.detectChanges();

    expect(component.finalPricingPayloadModel).toEqual(cloneDeep(model));
    expect(component.finalPricingState).toEqual(model);
  });

  it('should dispatch actions to fetch the labor and price data on init', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);

    const stateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('test'));

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const totalPriceAnTotalLaborSpy = spyOn(closeoutFacade, 'loadTotalLaborAndTotalPriceFromLineItem').and.callFake(
      () => {}
    );
    const laborDetailSpy = spyOn(closeoutFacade, 'loadLaborDetailFromLineItem').and.callFake(() => {});

    fixture.detectChanges();

    expect(totalPriceAnTotalLaborSpy).toHaveBeenCalledWith('test');
    expect(laborDetailSpy).toHaveBeenCalledWith('test');
  });

  it('should load closeout related data using estimate line item data when required fields have values', () => {
    const createdModel: BreakdownsPayload = {
      drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
      systemBreakdowns: [],
      totalLabor: 1.66,
      totalPrice: 28,
      wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
    };

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'lineItemTotalLaborAndTotalPrice$').and.returnValue(
      of({
        totalLabor: 1.66,
        totalPrice: 28,
      })
    );

    let lineItemBreakdowns = {
      drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
      wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
    };
    spyOnProperty(closeoutFacade, 'lineItemBreakdowns$').and.returnValue(of(lineItemBreakdowns));

    const loadLaborSpy = spyOn(closeoutFacade, 'loadTotalLaborUsingLineItemData').and.callFake(() => {});
    const finalPricingSpy = spyOn(closeoutFacade, 'loadFinalPricingUsingLineItemData').and.callFake(() => {});
    const loadBreakdownSpy = spyOn(closeoutFacade, 'loadBreakdownUsingLineItemData').and.callFake(() => {});

    const component = fixture.componentInstance;
    const estimateId = 'test';
    component.selectedEstimateId = estimateId;
    fixture.detectChanges();

    expect(loadLaborSpy).toHaveBeenCalledWith(createdModel);
    expect(finalPricingSpy).toHaveBeenCalledWith('test', createdModel);
    expect(loadBreakdownSpy).toHaveBeenCalledWith(createdModel, estimateId);
  });

  it('exportEstimate method from CloseoutStateService service should be called on exportButton button click', () => {
    const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
    const spyOnExportEstimate = spyOn(closeoutStateService, 'exportEstimate').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.exportEstimate();

    expect(spyOnExportEstimate).toHaveBeenCalled();
  });

  it('should call aptrinsicHandleDataChange and updateTotals on onDataChange', () => {
    const model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const totalsSpy = spyOn(closeoutFacade, 'updateTotalsUsingLineItemData').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    component.finalPricingPayloadModel = model;

    const aptrinsicSpy = spyOn(component, 'aptriniscHandleDataChange').and.callFake(() => {});
    fixture.detectChanges();

    component.onDataChange(null);

    expect(aptrinsicSpy).toHaveBeenCalledWith(null);
    expect(totalsSpy).toHaveBeenCalledWith(model);
  });

  it('should select element onFocusInAction', () => {
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  describe('aptriniscHandleDataChange', () => {
    it('should set changed to false if previousValue is 0', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutComponent);
      const component = fixture.componentInstance;

      const model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 0 };
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if previousValue is 1', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutComponent);
      const component = fixture.componentInstance;

      const model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerOverhead if changed', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutComponent);
      const component = fixture.componentInstance;

      const model = { id: '1', footerOverhead: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerOverhead: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerMarkup if changed', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutComponent);
      const component = fixture.componentInstance;

      const model = { id: '1', footerMarkup: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      const state = { id: '1', footerMarkup: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      const testObj = { previousValue: 1 };
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });
  });

  it('ngOnDestroy() should set alive to false', () => {
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const resetSpy = spyOn(closeoutFacade, 'resetFinalPricing').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(resetSpy).toHaveBeenCalled();
    expect(component.alive).toEqual(false);
  });

  it('closeout-wrapper should have hasBreadcrumbs class', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    fixture.detectChanges();

    const container = fixture.debugElement.query(By.css('.hasBreadcrumbs')).nativeElement as HTMLDivElement;

    expect(container).toBeDefined();
  });

  it('should get isFinalPricingLoaded', () => {
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'loadedFinalPricing$').and.returnValue(of(true));

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.isFinalPricingLoaded$.subscribe((result) => {
      expect(result).toBe(true);
    });
  });

  describe('TruEst_DEV_QuotationbyAreaReport', () => {
    [true, false].forEach((hasQuotationbyAreaReportEnabled) => {
      it(`should set hasQuotationbyAreaReportEnabled to ${hasQuotationbyAreaReportEnabled} based on TruEst_DEV_QuotationbyAreaReport`, () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.featureFlagData$ = of({
          TruEst_DEV_QuotationbyAreaReport: hasQuotationbyAreaReportEnabled,
        } as FeatureFlagsData.FeatureToggleData);

        const fixture = TestBed.createComponent(EstimateCloseoutComponent);
        const subject = fixture.componentInstance;
        fixture.detectChanges();

        expect(subject.hasQuotationbyAreaReportEnabled).toEqual(hasQuotationbyAreaReportEnabled);
      });
    });
  });

  it('should navigate to /quotation and setCloseoutFinalPrice into reports state on generateQuotation call', () => {
    const router = TestBed.inject(Router);
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const model = { id: '1', footerProjectTotal: 10} as FinalPricingPayloadModel;

    const routerSpy = spyOn(router, 'navigateByUrl');
    const reportsApiSpy = spyOn(reportsApi, 'setCloseoutFinalPrice');
    spyOnProperty(closeoutFacade, 'finalPricing$').and.returnValue(of(model));

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.generateQuotation();

    expect(routerSpy).toHaveBeenCalledWith('/quotation');
    expect(reportsApiSpy).toHaveBeenCalledWith(10);
  });
});
