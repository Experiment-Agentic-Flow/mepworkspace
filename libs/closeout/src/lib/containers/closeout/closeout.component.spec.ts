import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutComponent } from './closeout.component';
import { DxButtonModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { CloseoutFacade } from '@hcworkspace/persist';
import { Input, Output, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
@Component({ selector: 'mep-generalexpense', template: '' })
class GeneralExpenseDoubleComponent {
  @Input() generalExpense;
  @Input() generalExpenseList;
  @Input() manufacturers;
  @Output() saveGeneralExpense;
}

@Component({ selector: 'mep-equipment', template: '' })
class EquipmentDoubleComponent {
  @Input() equipment;
  @Input() equipmentList;
  @Input() manufacturers;
  @Output() saveEquipment;
}
@Component({ selector: 'mep-labor', template: '' })
class LaborDoubleComponent {
  @Input() laborTotals;
}

@Component({ selector: 'mep-sub-contractors', template: '' })
class SubContractorsDoubleComponent {
  @Input() subContractors;
}

@Component({ selector: 'mep-final-pricing', template: '' })
class FinalPricingDoubleComponent {
  @Input() finalPricing;
}


describe('CloseoutComponent', () => {

  let component: CloseoutComponent;
  let fixture: ComponentFixture<CloseoutComponent>;
  const store: Store<any> = <any>{
      select: () => { }
    };

  const closeoutFacade: CloseoutFacade = <any>{
    loadAllLaborTotals() {},
    loadEquipment() {},
    loadGeneralExpenses() {},
    loadSubContractors() {},
    loadFinalPricing() {},
    get laborTotals() {return;},
    get equipment() {return;},
    get generalExpenses() {return;},
    get subContractors() {return;},
    get laborfinalPricingTotals() {return;},
  }

  beforeEach(() => {
    const activatedRoute: ActivatedRoute = <any>{};

    TestBed.configureTestingModule({
      imports:[DxButtonModule],
      declarations: [ 
       CloseoutComponent,
        GeneralExpenseDoubleComponent, EquipmentDoubleComponent,LaborDoubleComponent,
        SubContractorsDoubleComponent, FinalPricingDoubleComponent],
      providers: [
        { provide: ActivatedRoute, useFactory: () => activatedRoute },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => store },]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
