import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CablePhaseUi } from './cable-phase.ui';

describe('CablePhaseUi', () => {
  let component: CablePhaseUi;
  let fixture: ComponentFixture<CablePhaseUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CablePhaseUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CablePhaseUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
