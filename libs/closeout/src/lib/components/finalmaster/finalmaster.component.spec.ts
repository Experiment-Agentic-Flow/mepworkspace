import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FinalmasterComponent } from './finalmaster.component';
import { FinalrentalequipmentComponent } from '../finalrentalequipment/finalrentalequipment.component';
import { FinalgeneralexpenseComponent } from '../finalgeneralexpense/finalgeneralexpense.component';
import { FinalsubcontractorComponent } from '../finalsubcontractor/finalsubcontractor.component';
import { FinallaborComponent } from '../finallabor/finallabor.component';
import { FinalmaterialComponent } from '../finalmaterial/finalmaterial.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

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
        MockComponent(FinalrentalequipmentComponent),
        MockComponent(FinalmaterialComponent),
        MockComponent(FinalgeneralexpenseComponent),
        MockComponent(FinalsubcontractorComponent),
        MockComponent(FinallaborComponent)]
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
