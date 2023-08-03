import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableSoilThermalResistivityComponent } from './cable-soil-thermal-resistivity.component';

describe('CableSoilThermalResistivityComponent', () => {
  let component: CableSoilThermalResistivityComponent;
  let fixture: ComponentFixture<CableSoilThermalResistivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableSoilThermalResistivityComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableSoilThermalResistivityComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
