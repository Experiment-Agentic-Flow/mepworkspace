import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyPhaseUi } from './supply-phase.ui';

describe('SupplyPhaseUi', () => {
  let component: SupplyPhaseUi;
  let fixture: ComponentFixture<SupplyPhaseUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyPhaseUi],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyPhaseUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
