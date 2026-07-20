import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmasterComponent } from './finalmaster.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import {
  MaterialPricingModel,
  LaborPricingModel,
  RentalEquipmentPricingModel,
  GeneralExpensePricingModel,
  SubContractorsPricingModel,
  QuotesPricingModel,
  FinalPricingPayloadModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { of, NEVER } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { By } from '@angular/platform-browser';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockService } from 'ng-mocks';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FinalmaterialComponent } from '../finalmaterial/finalmaterial.component';
import { FinallaborComponent } from '../finallabor/finallabor.component';
import { FinalrentalequipmentComponent } from '../finalrentalequipment/finalrentalequipment.component';
import { FinalgeneralexpenseComponent } from '../finalgeneralexpense/finalgeneralexpense.component';
import { FinalsubcontractorComponent } from '../finalsubcontractor/finalsubcontractor.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FinalquotesComponent } from '../finalquotes/finalquotes.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('FinalmasterComponent', () => {
  const dummyPayload: FinalPricingPayloadModel = {
    id: '-1',
    estimateId: '-1',
    materialPricing: new Object() as MaterialPricingModel,
    laborPricing: new Object() as LaborPricingModel,
    rentalEquipmentPricing: new Object() as RentalEquipmentPricingModel,
    generalExpensePricing: new Object() as GeneralExpensePricingModel,
    subContractorsPricing: new Object() as SubContractorsPricingModel,
    quotesPricing: new Object() as QuotesPricingModel,
    footerTax: -1,
    footerOverhead: -1,
    footerMarkup: -1,
    footerProjectTotal: -1,
  };

  let component: FinalmasterComponent;
  let fixture: ComponentFixture<FinalmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let aptrinsicStub: AptrinsicService;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.finalPricing$ = of(dummyPayload);
    spyOnAllFunctions(closeoutFacadeStub);

    aptrinsicStub = MockService(AptrinsicService);
    aptrinsicStub.aptrinsicTrack = jest.fn();

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = NEVER;

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFlagStatus = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: AptrinsicService, useValue: aptrinsicStub },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection(),
      ],
      declarations: [
        FinalmasterComponent,
        MockComponent(FinalmaterialComponent),
        MockComponent(FinallaborComponent),
        MockComponent(FinalrentalequipmentComponent),
        MockComponent(FinalgeneralexpenseComponent),
        MockComponent(FinalsubcontractorComponent),
        MockComponent(FinalquotesComponent),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalmasterComponent);
    component = fixture.componentInstance;
    component.quotesEnabled = signal(true);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closeoutFacade.finalPricing$.subscribe should set values when value is not null', () => {
    // Values already set during component onInit
    expect(component.materialPricingModel).toEqual(dummyPayload.materialPricing);
    expect(component.laborPricingModel).toEqual(dummyPayload.laborPricing);
    expect(component.rentalEquipmentPricingModel).toEqual(dummyPayload.rentalEquipmentPricing);
    expect(component.generalExpensePricingModel).toEqual(dummyPayload.generalExpensePricing);
    expect(component.subContractorsPricingModel).toEqual(dummyPayload.subContractorsPricing);
    expect(component.quotesPricingModel).toEqual(dummyPayload.quotesPricing);

    expect(component.geModelState).toEqual(dummyPayload.generalExpensePricing);
    expect(component.reModelState).toEqual(dummyPayload.rentalEquipmentPricing);
    expect(component.subModelState).toEqual(dummyPayload.subContractorsPricing);
    expect(component.laborPricingState).toEqual(dummyPayload.laborPricing);
    expect(component.materialPricingState).toEqual(dummyPayload.materialPricing);
    expect(component.quoteState).toEqual(dummyPayload.quotesPricing);
  });

  it('closeoutFacade.finalPricing$ not set values when is value is null', () => {
    closeoutFacadeStub.finalPricing$ = of(null);
    const fixture = TestBed.createComponent(FinalmasterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.materialPricingModel).toEqual(undefined);
    expect(component.laborPricingModel).toEqual(undefined);
    expect(component.rentalEquipmentPricingModel).toEqual(undefined);
    expect(component.generalExpensePricingModel).toEqual(undefined);
    expect(component.subContractorsPricingModel).toEqual(undefined);
    expect(component.quotesPricingModel).toEqual(undefined);

    expect(component.geModelState).toEqual(undefined);
    expect(component.reModelState).toEqual(undefined);
    expect(component.subModelState).toEqual(undefined);
    expect(component.laborPricingState).toEqual(undefined);
    expect(component.materialPricingState).toEqual(undefined);
    expect(component.finalquoteState).toEqual(undefined);
  });

  [
    {
      estimateVersion: 1,
      expectedResponse: false,
    },
    {
      estimateVersion: 2,
      expectedResponse: true,
    },
  ].forEach((testCase) => {
    it('estimatesFacade.selectedEstimate$ should set isV2Estimate to correct value', () => {
      const testEstimate = {
        version: testCase.estimateVersion,
      } as Estimate;
      estimatesApi.selectedEstimate$ = of(testEstimate);

      const fixture = TestBed.createComponent(FinalmasterComponent);
      const component = fixture.componentInstance;
      component.quotesEnabled = signal(true);
      fixture.detectChanges();

      expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
    });
  });

  it('should call facade updateMaterial with onMaterialChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    component.onMaterialChanged({});
    expect(closeoutFacadeStub.updateMaterial).toHaveBeenCalled();
  });

  it('should call facade updateMaterialUsingLineItemData with onMaterialChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    component.onMaterialChanged({});
    expect(closeoutFacadeStub.updateMaterialUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateLabor with onLaborChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    component.onLaborChanged({});
    expect(closeoutFacadeStub.updateLabor).toHaveBeenCalled();
  });

  it('should call facade updateLaborUsingLineItemData with onLaborChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    component.onLaborChanged({});
    expect(closeoutFacadeStub.updateLaborUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateRentalEquipment with onRentalEquipmentChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    component.reModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    const eq: RentalEquipmentPricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    component.onRentalEquipmentChanged(eq);
    expect(closeoutFacadeStub.updateRentalEquipment).toHaveBeenCalled();
  });

  it('should call facade updateRentalEquipment with onRentalEquipmentChanged call with reModelState.adjustment set to 1 for v1 estimates', () => {
    component.isV2Estimate = false;
    component.reModelState = {
      subtotal: 0,
      adjustment: 1,
      total: 0,
    };

    const eq: RentalEquipmentPricingModel = {
      subtotal: 0,
      adjustment: 1,
      total: 0,
    };

    component.onRentalEquipmentChanged(eq);
    expect(closeoutFacadeStub.updateRentalEquipment).toHaveBeenCalled();
  });

  it('should call facade updateRentalEquipmentUsingLineItemData with onRentalEquipmentChanged call for v2 estimates', () => {
    component.reModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    const eq: RentalEquipmentPricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };
    component.isV2Estimate = true;
    component.onRentalEquipmentChanged(eq);
    expect(closeoutFacadeStub.updateRentalEquipmentUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateGeneralExpense with onGeneralExpenseChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    component.geModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    component.onGeneralExpenseChanged({});
    expect(closeoutFacadeStub.updateGeneralExpense).toHaveBeenCalled();
  });

  it('should call facade updateGeneralExpense with onGeneralExpenseChanged call with geModelState.adjustment set to 1 for v1 estimates', () => {
    component.isV2Estimate = false;
    component.geModelState = {
      subtotal: 0,
      adjustment: 1,
      total: 0,
    };

    component.onGeneralExpenseChanged({});
    expect(closeoutFacadeStub.updateGeneralExpense).toHaveBeenCalled();
  });

  it('should call facade updateGeneralExpenseUsingLineItemData with onGeneralExpenseChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    component.geModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    component.onGeneralExpenseChanged({});
    expect(closeoutFacadeStub.updateGeneralExpenseUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateSubContractors with onSubContractorsChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    component.subModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractors).toHaveBeenCalled();
  });

  it('should call facade updateSubContractors with onSubContractorsChanged call with subModelState.adjustment set to 1 for v1 estimates', () => {
    component.isV2Estimate = false;
    component.subModelState = {
      subtotal: 0,
      adjustment: 1,
      total: 0,
    };
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractors).toHaveBeenCalled();
  });

  it('should call facade updateSubContractorsUsingLineItemData with onSubContractorsChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    component.subModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractorsUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateFinalQuotesUsingLineItemData with onFinalQuotesChanged call for v2 estimates', () => {
    component.finalquoteState = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };

    const fq: QuotesPricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    };
    component.isV2Estimate = true;
    component.onFinalQuotesChanged(fq);
    expect(closeoutFacadeStub.updateQuotesPricingModelUsingLineItemData).toHaveBeenCalled();
  });

  describe('aptrinsic', () => {
    it('iterate should set key to this.index if key is a number', () => {
      const testObj = { 1: 'value' };
      component.index = -1;
      component.iterate(testObj);
      expect(component.index).toEqual(1);
    });

    it('iterate should not update this.index if key is null', () => {
      component.index = -1;
      component.iterate(null);
      expect(component.index).toEqual(-1);
    });

    it('iterate should recurse if key is an object', () => {
      const iterateSpy = jest.spyOn(component, 'iterate').mockImplementation((...args) => {
        return Object.getPrototypeOf(component).iterate.apply(component, args);
      });
      const testObj = { 1: { 2: 'value' } };
      component.index = -1;
      component.iterate(testObj);

      expect(component.index).toEqual(2);
      expect(iterateSpy).toHaveBeenCalledTimes(2);
    });

    describe('aptrinsicHandleMaterialChange', () => {
      it('should set changed to false if materialPricingState.tax === 0 and key === tax', () => {
        const testObj = { tax: 1 };
        component.materialPricingState.tax = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.tax !== 0 and key === tax', () => {
        const testObj = { tax: 1 };
        component.materialPricingState.tax = -1;
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if materialPricingState.overhead === 0 and key === overhead', () => {
        const testObj = { overhead: 1 };
        component.materialPricingState.overhead = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.overhead !== 0 and key === overhead', () => {
        const testObj = { overhead: 1 };
        component.materialPricingState.overhead = -1;
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if materialPricingState.markup === 0 and key === markup', () => {
        const testObj = { markup: 1 };
        component.materialPricingState.markup = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.markup !== 0 and key === markup', () => {
        const testObj = { markup: 1 };
        component.materialPricingState.markup = -1;
        component.aptriniscHandleMaterialChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });
    });

    describe('aptriniscHandleLaborChange', () => {
      it('should set changed to false if laborPricingState.tax === 0 and key === tax', () => {
        const testObj = { tax: 2 };
        component.laborPricingState.tax = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.tax !== 0 and key === tax', () => {
        const testObj = { tax: 1 };
        component.laborPricingState.tax = -1;
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if laborPricingState.overhead === 0 and key === overhead', () => {
        const testObj = { overhead: 3 };
        component.laborPricingState.overhead = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.overhead !== 0 and key === overhead', () => {
        const testObj = { overhead: 1 };
        component.laborPricingState.overhead = -1;
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if laborPricingState.markup === 0 and key === markup', () => {
        const testObj = { markup: 4 };
        component.laborPricingState.markup = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.markup !== 0 and key === markup', () => {
        const testObj = { markup: 1 };
        component.laborPricingState.markup = -1;
        component.aptriniscHandleLaborChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });
    });

    describe('aptrinsicHandleQuotePricingChange', () => {
      it('should set changed to false if quoteState.adjustment === 0', () => {
        component.quoteState = { adjustment: 0 } as QuotesPricingModel;
        const testObj = { adjustment: 0 };
        component.aptrinsicHandleQuotePricingChange(testObj);
        const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
        expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
        expect(args[1]['Is Change']).toBe(false);
      });
    });

    it('should show mep-finalmaterial, mep-finallabor, mep-finalrentalequipment, mep-finalgeneralexpense, mep-finalsubcontractor, mep-finalquotes when isInitFinalPricing is true', () => {
      component.isInitFinalPricing = true;
      fixture.detectChanges();

      const finalmaterialElement = fixture.debugElement.query(By.css('mep-finalmaterial'));
      expect(finalmaterialElement).not.toBeNull();

      const finalrentalequipmentElement = fixture.debugElement.query(By.css('mep-finalrentalequipment'));
      expect(finalrentalequipmentElement).not.toBeNull();

      const finallaborElement = fixture.debugElement.query(By.css('mep-finallabor'));
      expect(finallaborElement).not.toBeNull();

      const finalgeneralexpenseElement = fixture.debugElement.query(By.css('mep-finalgeneralexpense'));
      expect(finalgeneralexpenseElement).not.toBeNull();

      const finalsubcontractorElement = fixture.debugElement.query(By.css('mep-finalsubcontractor'));
      expect(finalsubcontractorElement).not.toBeNull();

      const finalquotesElement = fixture.debugElement.query(By.css('mep-finalquotes'));
      expect(finalquotesElement).not.toBeNull();
    });

    it('should not show mep-finalmaterial, mep-finallabor, mep-finalrentalequipment, mep-finalgeneralexpense, mep-finalsubcontractor, mep-finalquotes when isInitFinalPricing is false', () => {
      component.isInitFinalPricing = false;
      fixture.detectChanges();

      const finalMaterialElement = fixture.debugElement.query(By.css('mep-finalmaterial'));
      expect(finalMaterialElement).toBeNull();

      const finalRentalequipmentElement = fixture.debugElement.query(By.css('mep-finalrentalequipment'));
      expect(finalRentalequipmentElement).toBeNull();

      const finalLaborElement = fixture.debugElement.query(By.css('mep-finallabor'));
      expect(finalLaborElement).toBeNull();

      const finalGeneralexpenseElement = fixture.debugElement.query(By.css('mep-finalgeneralexpense'));
      expect(finalGeneralexpenseElement).toBeNull();

      const finalSubcontractorElement = fixture.debugElement.query(By.css('mep-finalsubcontractor'));
      expect(finalSubcontractorElement).toBeNull();

      const finalQuotesElement = fixture.debugElement.query(By.css('mep-finalquotes'));
      expect(finalQuotesElement).toBeNull();
    });
  });

  describe('mep-finalquotes visibility', () => {
    it('should show mep-finalquotes when quotesEnabled returns true', () => {
      const fixture = TestBed.createComponent(FinalmasterComponent);
      const component = fixture.componentInstance;
      component.quotesEnabled = signal(true);
      fixture.detectChanges();

      const finalQuotesElement = fixture.debugElement.query(By.css('mep-finalquotes'));
      expect(finalQuotesElement).not.toBeNull();
    });

    it('should not show mep-finalquotes when quotesEnabled returns false', () => {
      const fixture = TestBed.createComponent(FinalmasterComponent);
      const component = fixture.componentInstance;
      component.quotesEnabled = signal(false);
      fixture.detectChanges();

      const finalQuotesElement = fixture.debugElement.query(By.css('mep-finalquotes'));
      expect(finalQuotesElement).toBeNull();
    });
  });
});
