import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseoutComponent } from './closeout.component';
import { DxDataGridModule } from 'devextreme-angular';
import { LaborComponent } from '../../components/labor/labor.component';
import { EquipmentComponent } from '../../components/equipment/equipment.component';
import { SubContractorsComponent } from '../../components/sub-contractors/sub-contractors.component';
import { GnaComponent } from '../../components/gna/gna.component';
import { FinalPricingComponent } from '../../components/final-pricing/final-pricing.component';
import { Store } from '@ngrx/store';
import { CloseoutFacade } from '@hcworkspace/persist';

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


    TestBed.configureTestingModule({
      imports:[DxDataGridModule],
      declarations: [ CloseoutComponent, LaborComponent, EquipmentComponent, SubContractorsComponent, GnaComponent, FinalPricingComponent ],
      providers: [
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
