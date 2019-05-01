import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinalmaterialcalculatorComponent } from './finalmaterialcalculator.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalmaterialdetailComponent } from '../finalmaterialdetail/finalmaterialdetail.component';
import { MockComponent } from 'ng-mocks';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MaterialPricingModel } from '@hcworkspace/persist';
describe('FinalmaterialcalculatorComponent', () => {
  let component: FinalmaterialcalculatorComponent;
  let fixture: ComponentFixture<FinalmaterialcalculatorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [FinalmaterialcalculatorComponent, MockComponent(FinalmaterialdetailComponent)]
    })
      .compileComponents();
  }));

  beforeEach(() => {

    const dummyMaterialPricingModel: MaterialPricingModel = {

      subtotal: 0,
      tax: 0,
      overhead: 0,
      markup: 0,
      total: 0,
      pricedItemsTotalCost: 0,
      quotedItemsTotalCost: 0,

    }
    fixture = TestBed.createComponent(FinalmaterialcalculatorComponent);
    component = fixture.componentInstance;
    component.materialPricingModel = dummyMaterialPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

