import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffPricingLaborComponent } from './takeoff-pricing-labor.component';

describe('TakeoffPricingLaborComponent', () => {
  let component: TakeoffPricingLaborComponent;
  let fixture: ComponentFixture<TakeoffPricingLaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffPricingLaborComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
