import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmasterComponent } from './finalmaster.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import {
  MaterialPricingModel,
  LaborPricingModel,
  RentalEquipmentPricingModel,
  GeneralExpensePricingModel,
  SubContractorsPricingModel,
  FinalPricingPayloadModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { using } from 'jasmine-test-cases';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { By } from '@angular/platform-browser';

@Component({ template: '', selector: 'mep-finalmaterial' })
class FinalmaterialMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() materialPricingModel: MaterialPricingModel;
}

@Component({ template: '', selector: 'mep-finallabor' })
class FinallaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() laborPricingModel: LaborPricingModel;
  @Input() isV2Estimate: boolean;
}

@Component({ template: '', selector: 'mep-finalrentalequipment' })
class FinalrentalequipmentMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  @Input() isV2Estimate: boolean;
}

@Component({ template: '', selector: 'mep-finalgeneralexpense' })
class FinalgeneralexpenseMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() generalExpensePricingModel: GeneralExpensePricingModel;
  @Input() isV2Estimate: boolean;
}

@Component({ template: '', selector: 'mep-finalsubcontractor' })
class FinalsubcontractorMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorsPricingModel: SubContractorsPricingModel;
  @Input() isV2Estimate: boolean;
}

describe('FinalmasterComponent', () => {
  let dummyPayload: FinalPricingPayloadModel = {
    id: '-1',
    estimateId: '-1',
    materialPricing: new Object() as MaterialPricingModel,
    laborPricing: new Object() as LaborPricingModel,
    rentalEquipmentPricing: new Object() as RentalEquipmentPricingModel,
    generalExpensePricing: new Object() as GeneralExpensePricingModel,
    subContractorsPricing: new Object() as SubContractorsPricingModel,
    footerTax: -1,
    footerOverhead: -1,
    footerMarkup: -1,
    footerProjectTotal: -1,
  };

  let component: FinalmasterComponent;
  let fixture: ComponentFixture<FinalmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any>{
    get finalPricing$() {
      return of(dummyPayload)
    },
    updateMaterial: function () {},
    updateLabor: function () {},
    updateRentalEquipment: function () {},
    updateGeneralExpense: function () {},
    updateSubContractors: function () {},
    updateMaterialUsingLineItemData: function () {},
    updateLaborUsingLineItemData: function () {},
    updateRentalEquipmentUsingLineItemData: function () {},
    updateGeneralExpenseUsingLineItemData: function () {},
    updateSubContractorsUsingLineItemData: function () {},
  };

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},
  };

  const dummyEstimate = <any>{
    version: 1,
  };

  let estimateFacadeStub: HcuiEstimatesFacade;
  estimateFacadeStub = <any>{
    selectedEstimate$: of(dummyEstimate),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
      declarations: [
        FinalmasterComponent,
        FinalmaterialMockComponent,
        FinallaborMockComponent,
        FinalrentalequipmentMockComponent,
        FinalgeneralexpenseMockComponent,
        FinalsubcontractorMockComponent,
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmasterComponent);
    component = fixture.componentInstance;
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

    expect(component.geModelState).toEqual(dummyPayload.generalExpensePricing);
    expect(component.reModelState).toEqual(dummyPayload.rentalEquipmentPricing);
    expect(component.subModelState).toEqual(dummyPayload.subContractorsPricing);
    expect(component.laborPricingState).toEqual(dummyPayload.laborPricing);
    expect(component.materialPricingState).toEqual(dummyPayload.materialPricing);
  });

  it('closeoutFacade.finalPricing$ not set values when is value is null', () => {
    spyOnProperty(closeoutFacadeStub, 'finalPricing$').and.returnValue(of(null));

    const fixture = TestBed.createComponent(FinalmasterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.materialPricingModel).toEqual(undefined);
    expect(component.laborPricingModel).toEqual(undefined);
    expect(component.rentalEquipmentPricingModel).toEqual(undefined);
    expect(component.generalExpensePricingModel).toEqual(undefined);
    expect(component.subContractorsPricingModel).toEqual(undefined);

    expect(component.geModelState).toEqual(undefined);
    expect(component.reModelState).toEqual(undefined);
    expect(component.subModelState).toEqual(undefined);
    expect(component.laborPricingState).toEqual(undefined);
    expect(component.materialPricingState).toEqual(undefined);
  });

  using
    .cases([1, false], [2, true])
    .it(
      'estimatesFacade.selectedEstimate$ should set isV2Estimate to correct value',
      (estimateVersion, expectedResponse) => {
        const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
        const testEstimate = <any>{
          version: estimateVersion,
        };
        estimateFacade.selectedEstimate$ = of(testEstimate);

        const fixture = TestBed.createComponent(FinalmasterComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isV2Estimate).toEqual(expectedResponse);
      }
    );

  it('should call facade updateMaterial with onMaterialChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    spyOn(closeoutFacadeStub, 'updateMaterial');
    component.onMaterialChanged({});
    expect(closeoutFacadeStub.updateMaterial).toHaveBeenCalled();
  });

  it('should call facade updateMaterialUsingLineItemData with onMaterialChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    spyOn(closeoutFacadeStub, 'updateMaterialUsingLineItemData');
    component.onMaterialChanged({});
    expect(closeoutFacadeStub.updateMaterialUsingLineItemData).toHaveBeenCalled();
  });

  it('should call facade updateLabor with onLaborChanged call for v1 estimates', () => {
    component.isV2Estimate = false;
    spyOn(closeoutFacadeStub, 'updateLabor');
    component.onLaborChanged({});
    expect(closeoutFacadeStub.updateLabor).toHaveBeenCalled();
  });

  it('should call facade updateLaborUsingLineItemData with onLaborChanged call for v2 estimates', () => {
    component.isV2Estimate = true;
    spyOn(closeoutFacadeStub, 'updateLaborUsingLineItemData');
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

    spyOn(closeoutFacadeStub, 'updateRentalEquipment');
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

    spyOn(closeoutFacadeStub, 'updateRentalEquipment');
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
    spyOn(closeoutFacadeStub, 'updateRentalEquipmentUsingLineItemData');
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

    spyOn(closeoutFacadeStub, 'updateGeneralExpense');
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

    spyOn(closeoutFacadeStub, 'updateGeneralExpense');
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

    spyOn(closeoutFacadeStub, 'updateGeneralExpenseUsingLineItemData');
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
    spyOn(closeoutFacadeStub, 'updateSubContractors');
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
    spyOn(closeoutFacadeStub, 'updateSubContractors');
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
    spyOn(closeoutFacadeStub, 'updateSubContractorsUsingLineItemData');
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractorsUsingLineItemData).toHaveBeenCalled();
  });

  describe('aptrinsic', () => {
    it('iterate should set key to this.index if key is a number', () => {
      let testObj = { 1: 'value' };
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
      let iterateSpy = spyOn(component, 'iterate').and.callThrough();
      let testObj = { 1: { 2: 'value' } };
      component.index = -1;
      component.iterate(testObj);

      expect(component.index).toEqual(2);
      expect(iterateSpy).toHaveBeenCalledTimes(2);
    });

    describe('aptrinsicHandleMaterialChange', () => {
      it('should set changed to false if materialPricingState.tax === 0 and key === tax', () => {
        let testObj = { tax: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.tax = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.tax !== 0 and key === tax', () => {
        let testObj = { tax: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.tax = -1;
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if materialPricingState.overhead === 0 and key === overhead', () => {
        let testObj = { overhead: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.overhead = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.overhead !== 0 and key === overhead', () => {
        let testObj = { overhead: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.overhead = -1;
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if materialPricingState.markup === 0 and key === markup', () => {
        let testObj = { markup: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.markup = Number(0);
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if materialPricingState.markup !== 0 and key === markup', () => {
        let testObj = { markup: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.materialPricingState.markup = -1;
        component.aptriniscHandleMaterialChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });
    });

    describe('aptriniscHandleLaborChange', () => {
      it('should set changed to false if laborPricingState.tax === 0 and key === tax', () => {
        let testObj = { tax: 2 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.tax = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.tax !== 0 and key === tax', () => {
        let testObj = { tax: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.tax = -1;
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if laborPricingState.overhead === 0 and key === overhead', () => {
        let testObj = { overhead: 3 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.overhead = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.overhead !== 0 and key === overhead', () => {
        let testObj = { overhead: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.overhead = -1;
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });

      it('should set changed to false if laborPricingState.markup === 0 and key === markup', () => {
        let testObj = { markup: 4 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.markup = Number(0);
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(false);
      });

      it('should set changed to true if laborPricingState.markup !== 0 and key === markup', () => {
        let testObj = { markup: 1 };
        let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
        component.laborPricingState.markup = -1;
        component.aptriniscHandleLaborChange(testObj);
        let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
        expect(aptrinsicSpy).toHaveBeenCalled();
        //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
        expect(args[1]['Is Change']).toBe(true);
      });
    });

    it('should show mep-finalmaterial, mep-finallabor, mep-finalrentalequipment, mep-finalgeneralexpense, mep-finalsubcontractor when isInitFinalPricing is true', () => {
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
    });


    it('should not show mep-finalmaterial, mep-finallabor, mep-finalrentalequipment, mep-finalgeneralexpense, mep-finalsubcontractor when isInitFinalPricing is false', () => {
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

    });
  });
});
