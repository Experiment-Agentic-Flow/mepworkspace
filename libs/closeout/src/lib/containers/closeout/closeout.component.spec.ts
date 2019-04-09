import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutComponent } from './closeout.component';
import { DxButtonModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { CloseoutFacade } from '@hcworkspace/persist';
import { Input, Output, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LaborComponent } from '../../components/labor/labor.component';
import { MockComponent } from 'ng-mocks';
import { EquipmenttabComponent } from '../../components/equipmenttab/equipmenttab.component';
import { GetabComponent } from '../../components/getab/getab.component';
import { SubContractorsComponent } from '../../components/sub-contractors/sub-contractors.component';
import { FinalPricingComponent } from '../../components/final-pricing/final-pricing.component';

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
        MockComponent(LaborComponent),
        MockComponent(EquipmenttabComponent),
        MockComponent(GetabComponent),
        MockComponent(SubContractorsComponent),
        MockComponent(FinalPricingComponent)
      ],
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
