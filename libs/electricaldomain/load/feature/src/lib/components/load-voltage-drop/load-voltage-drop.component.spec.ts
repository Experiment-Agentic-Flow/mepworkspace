import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadVoltageDropComponent } from './load-voltage-drop.component';

describe('LoadVoltageDropComponent', () => {
  let component: LoadVoltageDropComponent;
  let fixture: ComponentFixture<LoadVoltageDropComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadVoltageDropComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadVoltageDropComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
