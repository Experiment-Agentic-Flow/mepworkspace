import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributorPricingComponent } from './distributor-pricing.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('DistributorPricingComponent', () => {
  let component: DistributorPricingComponent;
  let fixture: ComponentFixture<DistributorPricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports:[RouterTestingModule],
      declarations: [ DistributorPricingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DistributorPricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
