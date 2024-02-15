import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSoilThermalResistivityUi } from './cable-soil-thermal-resistivity.ui';

describe('CableSoilThermalResistivityUi', () => {
  let component: CableSoilThermalResistivityUi;
  let fixture: ComponentFixture<CableSoilThermalResistivityUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSoilThermalResistivityUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableSoilThermalResistivityUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
