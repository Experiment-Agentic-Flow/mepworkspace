import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyVoltageComponent } from './supply-voltage.component';

describe('SupplyVoltageComponent', () => {
  let component: SupplyVoltageComponent;
  let fixture: ComponentFixture<SupplyVoltageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyVoltageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
