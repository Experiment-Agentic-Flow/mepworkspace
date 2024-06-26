import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplySpecificPhaseComponent } from './supply-specific-phase.component';

describe('SupplySpecificPhaseComponent', () => {
  let component: SupplySpecificPhaseComponent;
  let fixture: ComponentFixture<SupplySpecificPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplySpecificPhaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplySpecificPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
