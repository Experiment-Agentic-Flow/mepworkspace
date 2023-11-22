import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadPhaseComponent } from './load-phase.component';

describe('LoadPhaseComponent', () => {
  let component: LoadPhaseComponent;
  let fixture: ComponentFixture<LoadPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadPhaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
