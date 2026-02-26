import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SupplyFaultLevelCalculatorComponent } from './supply-fault-level-calculator.component';

describe('SupplyFaultLevelCalculatorComponent', () => {
  let component: SupplyFaultLevelCalculatorComponent;
  let fixture: ComponentFixture<SupplyFaultLevelCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyFaultLevelCalculatorComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create', () => {
    expect(() => {
      fixture = TestBed.createComponent(SupplyFaultLevelCalculatorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    }).toThrowError('SupplyFaultLevelCalculatorComponent is obsolete and should not be used.');
  });
});
