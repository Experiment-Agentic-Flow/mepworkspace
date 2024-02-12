import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadVoltageDropLimitComponent } from './load-voltage-drop-limit.component';

describe('LoadVoltageDropLimitComponent', () => {
  let component: LoadVoltageDropLimitComponent;
  let fixture: ComponentFixture<LoadVoltageDropLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadVoltageDropLimitComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadVoltageDropLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
