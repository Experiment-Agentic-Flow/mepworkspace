import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateCloseoutFinalPricingComponent } from './estimate-closeout-final-pricing.component';

describe('EstimateCloseoutFinalPricingComponent', () => {
  let component: EstimateCloseoutFinalPricingComponent;
  let fixture: ComponentFixture<EstimateCloseoutFinalPricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimateCloseoutFinalPricingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutFinalPricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
