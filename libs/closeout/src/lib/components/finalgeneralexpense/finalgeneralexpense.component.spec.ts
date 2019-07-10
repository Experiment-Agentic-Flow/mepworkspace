import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { FinalgeneralexpenseComponent } from './finalgeneralexpense.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { GeneralExpensePricingModel } from '@hcworkspace/persist';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinalgeneralexpenseComponent', () => {
  let component: FinalgeneralexpenseComponent;
  let fixture: ComponentFixture<FinalgeneralexpenseComponent>;

  

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule],
      declarations: [ FinalgeneralexpenseComponent ],
      providers: [{provide: Router, useValue: mockRouter }]
    })
    .compileComponents();
  }));

  beforeEach(() => {

    const dummyGeneralExpensePricingModel: GeneralExpensePricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0,
    }

    fixture = TestBed.createComponent(FinalgeneralexpenseComponent);
    component = fixture.componentInstance;
    component.generalExpensePricingModel = dummyGeneralExpensePricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewGeneralExpense', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewGeneralExpense();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });
});
