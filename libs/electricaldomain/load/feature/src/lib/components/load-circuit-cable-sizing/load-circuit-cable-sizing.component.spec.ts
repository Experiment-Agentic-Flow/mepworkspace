import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadCircuitCableSizingComponent } from './load-circuit-cable-sizing.component';

describe('LoadCircuitCableSizingComponent', () => {
  let component: LoadCircuitCableSizingComponent;
  let fixture: ComponentFixture<LoadCircuitCableSizingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadCircuitCableSizingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadCircuitCableSizingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
