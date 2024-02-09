import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadTruePowerComponent } from './load-true-power.component';

describe('LoadTruePowerComponent', () => {
  let component: LoadTruePowerComponent;
  let fixture: ComponentFixture<LoadTruePowerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadTruePowerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadTruePowerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
