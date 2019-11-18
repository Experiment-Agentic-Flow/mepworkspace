import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmasterComponent } from './finalmaster.component';
import { CloseoutFacade, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel } from '@hcworkspace/persist';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';

@Component({ template: '', selector: 'mep-finalmaterial' })
  class FinalmaterialMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() materialPricingModel: MaterialPricingModel;
  }

@Component({ template: '', selector: 'mep-finallabor' })
class FinallaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() laborPricingModel: LaborPricingModel;
}

@Component({ template: '', selector: 'mep-finalrentalequipment' })
class FinalrentalequipmentMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() rentalEquipmentPricingModel: RentalEquipmentPricingModel;
}

@Component({ template: '', selector: 'mep-finalgeneralexpense' })
class FinalgeneralexpenseMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() generalExpensePricingModel: GeneralExpensePricingModel;
}

@Component({ template: '', selector: 'mep-finalsubcontractor' })
class FinalsubcontractorMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorsPricingModel: SubContractorsPricingModel;
}

describe('FinalmasterComponent', () => {
  let component: FinalmasterComponent;
  let fixture: ComponentFixture<FinalmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    finalPricing$: of(),
    updateMaterial: function() {},
    updateLabor: function() {},
    updateRentalEquipment: function() {},
    updateGeneralExpense: function() {},
    updateSubContractors: function() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
       providers: [
         {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
       ],
      declarations: [ FinalmasterComponent,
        FinalmaterialMockComponent,
        FinallaborMockComponent,
        FinalrentalequipmentMockComponent,
        FinalgeneralexpenseMockComponent,
        FinalsubcontractorMockComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call facade updateMaterial with onMaterialChanged call', () => {
    spyOn(closeoutFacadeStub, 'updateMaterial');
    component.onMaterialChanged({});
    expect(closeoutFacadeStub.updateMaterial).toHaveBeenCalled();
  });

  it('should call facade updateLabor with onLaborChanged call', () => {
    spyOn(closeoutFacadeStub, 'updateLabor');
    component.onLaborChanged({});
    expect(closeoutFacadeStub.updateLabor).toHaveBeenCalled();
  });

  it('should call facade updateRentalEquipment with onRentalEquipmentChanged call', () => {
    spyOn(closeoutFacadeStub, 'updateRentalEquipment');
    component.onRentalEquipmentChanged({});
    expect(closeoutFacadeStub.updateRentalEquipment).toHaveBeenCalled();
  });

  it('should call facade updateGeneralExpense with onGeneralExpenseChanged call', () => {
    spyOn(closeoutFacadeStub, 'updateGeneralExpense');
    component.onGeneralExpenseChanged({});
    expect(closeoutFacadeStub.updateGeneralExpense).toHaveBeenCalled();
  });

  it('should call facade updateSubContractors with onSubContractorsChanged call', () => {
    spyOn(closeoutFacadeStub, 'updateSubContractors');
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractors).toHaveBeenCalled();
  });
});
