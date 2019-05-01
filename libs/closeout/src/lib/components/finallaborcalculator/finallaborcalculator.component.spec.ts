import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { FinallaborcalculatorComponent } from './finallaborcalculator.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinallabordetailComponent } from '../finallabordetail/finallabordetail.component';
import { MockComponent } from 'ng-mocks';
import { LaborPricingModel } from '@hcworkspace/persist';
describe('FinallaborcalculatorComponent', () => {
  let component: FinallaborcalculatorComponent;
  let fixture: ComponentFixture<FinallaborcalculatorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ FinallaborcalculatorComponent, MockComponent(FinallabordetailComponent) ]
    })
    .compileComponents();
  }));

  beforeEach(() => {

    const dummyLaborPricingModel: LaborPricingModel = {
      subtotal: 0,
        tax:  0,
        overhead:  0,
        markup:  0,
        total:  0,
        directLaborTotalCost:  0,
        breakdownFactoringTotalCost:  0,
        indirectLaborTotalCost:  0,
    }

    fixture = TestBed.createComponent(FinallaborcalculatorComponent);
    component = fixture.componentInstance;
    component.laborPricingModel = dummyLaborPricingModel;
    fixture.detectChanges();
  });

 it('should create', () => {
    expect(component).toBeTruthy();
  });
});
