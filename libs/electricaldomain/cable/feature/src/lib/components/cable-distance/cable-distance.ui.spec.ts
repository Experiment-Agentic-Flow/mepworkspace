import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDistanceUi } from './cable-distance.ui';
import {
  CableFacade,
  CableThermalInsulation,
  CableThermalInsulationOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import {
  ElectableNumberWithOptions,
  NumberOptions,
  NumberWithOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions } from '../../../test-setup';

describe('CableDistanceUi', () => {
  let component: CableDistanceUi;
  let fixture: ComponentFixture<CableDistanceUi>;
  let thIns: CableThermalInsulation = {
    distance: 10,
    shouldOverrideCi: true,
    overrideCi: 0.56,
  };

  let thInsOpts: CableThermalInsulationOptions = {
    distance: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    shouldOverrideCi: {
      available: false,
      notAvailableReason: '',
    },
    overrideCi: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    calculatedCi: 0,
  };
  let cableFacade: Partial<CableFacade> = {
    thermalInsulation$: of(thIns),
    fetchedthermalInsulationOptions$: of(thInsOpts),
    inputEnabledSignal: signal(true),
    updateDetailsValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
    overrideCiWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    distanceWithOptionsSignal: signal<NumberWithOptions>({ value: 15, options: defNumberOptions }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableDistanceUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableDistanceUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
