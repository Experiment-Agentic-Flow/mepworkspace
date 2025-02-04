import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTemperatureUi } from './cable-temperature.ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableFacade, CableThermalProperties, CableThermalPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';

describe('CableTemperatureUi', () => {
  let component: CableTemperatureUi;
  let fixture: ComponentFixture<CableTemperatureUi>;
  let thermalSettings : CableThermalProperties = {
    temperature: 15,
    overrideCa: 35,
    shouldOverrideCa: false
  };
  let opts : CableThermalPropertiesOptions = {
    temperature: {
      minValue: 15,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue : 60,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 15
    },
    calculatedCa : 1.5,
    overrideCa: {
      minValue: 0,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue : 15,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0
    },
    shouldOverrideCa: {
      available: true,
      notAvailableReason: '',
    },
    isInGround: false
  }

  let cableFacade: Partial<CableFacade> = {
    thermalSettings$ : of(thermalSettings),
    fetchedCableThermalSettingsOptions$ : of(opts),
    fetchedCalculatedCa$: of(1.5)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableTemperatureUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CableTemperatureUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
