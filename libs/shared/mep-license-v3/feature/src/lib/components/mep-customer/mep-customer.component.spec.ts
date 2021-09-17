import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MepCustomerComponent } from './mep-customer.component';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MepCustomerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
