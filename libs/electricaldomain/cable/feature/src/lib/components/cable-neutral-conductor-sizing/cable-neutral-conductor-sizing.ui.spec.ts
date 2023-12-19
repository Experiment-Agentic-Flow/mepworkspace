import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableNeutralConductorSizingUi } from './cable-neutral-conductor-sizing.ui';

describe('CableNeutralConductorSizingUi', () => {
  let component: CableNeutralConductorSizingUi;
  let fixture: ComponentFixture<CableNeutralConductorSizingUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableNeutralConductorSizingUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableNeutralConductorSizingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
