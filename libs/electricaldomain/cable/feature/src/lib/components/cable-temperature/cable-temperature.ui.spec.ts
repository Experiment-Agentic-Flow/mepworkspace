import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTemperatureUi } from './cable-temperature.ui';

describe('CableTemperatureUi', () => {
  let component: CableTemperatureUi;
  let fixture: ComponentFixture<CableTemperatureUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableTemperatureUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTemperatureUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
