import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSoilThermalResistivityUi } from './cable-soil-thermal-resistivity.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { ElectableNumberWithOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions } from '../../../test-setup';

describe('CableSoilThermalResistivityUi', () => {
  let component: CableSoilThermalResistivityUi;
  let fixture: ComponentFixture<CableSoilThermalResistivityUi>;
  let inGrdProp : InGroundProperties = {
    depthOfLay: 0,
    shouldOverrideCd: false,
    overrideCd: 0,
    soilThermalResistivity: 0,
    shouldOverrideCs: false,
    overrideCs: 0
  }

  let inGrdOpts : InGroundPropertiesOptions = {
    depthOfLay: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    shouldOverrideCd: {
      available: false,
      notAvailableReason: ''
    },
    overrideCd: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    calculatedCd: 0,
    soilThermalResistivity: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    shouldOverrideCs: {
      available: false,
      notAvailableReason: ''
    },
    overrideCs: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    soilThermalResistivitySelOptions: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    calculatedCs: 0,
    showSoilResistivityDropDown: false
  }

  let cableFacade: Partial<CableFacade> = {
    inGroudProperties$ : of(inGrdProp),
    fetchedInGroundPropertiesOptions$ : of(inGrdOpts),
    fetchedCalculatedCs$ : of(0.567),
    inputEnabledSignal: signal(true),
    soilThermalResistivityWithOptionsSignal: signal<NumberWithOptions>({value: 1, options: defNumberOptions}),
    updateDetailsValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void { },
    overrideCsWithOptionsSignal: signal<ElectableNumberWithOptions>({value: 15, options: defNumberOptions, elected: false}),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSoilThermalResistivityUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers : [{provide: CableFacade, useValue: cableFacade},
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableSoilThermalResistivityUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
