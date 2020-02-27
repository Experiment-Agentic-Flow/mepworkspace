import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmasterComponent } from './finalmaster.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel } from '@hcworkspace/data-models/estimate-models';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/gainsight';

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

  const aptrinsicStub = <any> {
    aptrinsicTrack(e, o) {},

    CL_ChangeDirectLaborType:  "Closeout - Change Direct Labor Type",
    NewType: "NewType",
    WasOldFilledIn: "Was Old Filled In",
    IsNewFilledIn: "Is New Filled In",
  
    CL_ChangeTax: "Closeout - Change Tax",
    CL_ChangeOverhead: "Closeout - Change Overhead",
    CL_ChangeMarkup: "Closeout - Change Markup",
    CL_ChangeAdjustment:"Closeout - Change Adjustment", 
  
    Activity: "Activity",
    Level: "Level",
    IsChange: "Is Change",
    Value: "Value",
  
    CL_ChangeBurden: "Closeout - Change Burden",
    CL_ChangeFringe: "Closeout - Change Fringe",
    TableType: "Table Type",
    AreBothPopulated: "Are Both Populated",
  
    CL_ChangeCalcLaborName: "Closeout - Change Calculated Labor Name",
    RowNum: "Row #",
    NewName: "New Name"

  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
       providers: [
         {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
         { provide: AptrinsicService, useFactory: () => aptrinsicStub}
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

    component.reModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0
    };

    const eq : RentalEquipmentPricingModel = {
      subtotal: 0,
      adjustment: 0, 
      total: 0
    };

    spyOn(closeoutFacadeStub, 'updateRentalEquipment');
    component.onRentalEquipmentChanged(eq);
    expect(closeoutFacadeStub.updateRentalEquipment).toHaveBeenCalled();
  });

  it('should call facade updateGeneralExpense with onGeneralExpenseChanged call', () => {

    component.geModelState  = {
      subtotal: 0,
      adjustment: 0,
      total: 0
    };

    spyOn(closeoutFacadeStub, 'updateGeneralExpense');
    component.onGeneralExpenseChanged({});
    expect(closeoutFacadeStub.updateGeneralExpense).toHaveBeenCalled();
  });

  it('should call facade updateSubContractors with onSubContractorsChanged call', () => {
    component.subModelState = {
      subtotal: 0,
      adjustment: 0,
      total: 0

    };
    spyOn(closeoutFacadeStub, 'updateSubContractors');
    component.onSubContractorsChanged({});
    expect(closeoutFacadeStub.updateSubContractors).toHaveBeenCalled();
  });
});
