import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyVoltagedropsettingComponent } from './supply-voltagedropsetting.component';

describe('SupplyVoltagedropsettingComponent', () => {
  let component: SupplyVoltagedropsettingComponent;
  let fixture: ComponentFixture<SupplyVoltagedropsettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyVoltagedropsettingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltagedropsettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
