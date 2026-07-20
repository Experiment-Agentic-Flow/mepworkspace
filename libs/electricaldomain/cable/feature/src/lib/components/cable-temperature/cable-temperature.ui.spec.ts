import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CableFacade,
  CableThermalProperties,
  CableThermalPropertiesOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  ElectableNumberWithOptions,
  NumberWithOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { defNumberOptions } from '../../../test-setup';
import { CableTemperatureUi } from './cable-temperature.ui';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableTemperatureUi', () => {
  let component: CableTemperatureUi;
  let fixture: ComponentFixture<CableTemperatureUi>;
  const inputEnabledSignal = signal(true);
  let thermalSettings: CableThermalProperties = {
    temperature: 15,
    overrideCa: 35,
    shouldOverrideCa: false,
  };
  let opts: CableThermalPropertiesOptions = {
    temperature: {
      minValue: 15,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue: 60,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 15,
    },
    calculatedCa: 1.5,
    overrideCa: {
      minValue: 0,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue: 15,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
    },
    shouldOverrideCa: {
      available: true,
      notAvailableReason: '',
    },
    isInGround: false,
    defaultTemperature: 30,
  };

  let cableFacade: Partial<CableFacade> = {
    thermalSettings$: of(thermalSettings),
    fetchedCableThermalSettingsOptions$: of(opts),
    fetchedDefaultTemperature$: of(opts.defaultTemperature),
    fetchedCalculatedCa$: of(1.5),
    inputEnabledSignal,
    updateDetailsValidationErrors: jest.fn(),
    updateShouldOverrideCa: jest.fn(),
    temperatureWithOptionsSignal: signal<NumberWithOptions>({ value: 15, options: defNumberOptions }),
    overrideCaWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;
  const temperatureInputName: string = 'Temperature';
  const caInputName: string = 'ca';

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableTemperatureUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTemperatureUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    inputEnabledSignal.set(true);
    opts.temperature!.available = true;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display ambient temperature container when temperature option is unavailable', () => {
    opts.temperature!.available = false;
    fixture.detectChanges();

    const ambientTemperatureContainer = fixture.nativeElement.querySelector('.cable-temp-container');

    expect(ambientTemperatureContainer).toBeNull();

    opts.temperature!.available = true;
    fixture.detectChanges();

    const visibleAmbientTemperatureContainer = fixture.nativeElement.querySelector('.cable-temp-container');

    expect(visibleAmbientTemperatureContainer).not.toBeNull();
  });

  it('should not display ambient temperature container when input signal is disabled', () => {
    inputEnabledSignal.set(false);
    fixture.detectChanges();

    const ambientTemperatureContainer = fixture.nativeElement.querySelector('.cable-temp-container');

    expect(ambientTemperatureContainer).toBeNull();

    inputEnabledSignal.set(true);
    fixture.detectChanges();

    const visibleAmbientTemperatureContainer = fixture.nativeElement.querySelector('.cable-temp-container');

    expect(visibleAmbientTemperatureContainer).not.toBeNull();
  });

  describe('isTemperatureAvailable', () => {
    it('should return false when opts is null', () => {
      // Arrange
      const options = null as NumberWithOptions['options'];

      // Act
      const result = component.isTemperatureAvailable(options, true);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when opts.available is false', () => {
      // Arrange
      const options = { ...defNumberOptions, available: false };

      // Act
      const result = component.isTemperatureAvailable(options, true);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when isInputEnabled is false', () => {
      // Arrange
      const options = { ...defNumberOptions, available: true };

      // Act
      const result = component.isTemperatureAvailable(options, false);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when both opts.available and isInputEnabled are false', () => {
      // Arrange
      const options = { ...defNumberOptions, available: false };

      // Act
      const result = component.isTemperatureAvailable(options, false);

      // Assert
      expect(result).toBe(false);
    });

    it('should return true when both opts.available and isInputEnabled are true', () => {
      // Arrange
      const options = { ...defNumberOptions, available: true };

      // Act
      const result = component.isTemperatureAvailable(options, true);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('onUpdateShouldOverrideCa', () => {
    it('should send Gainsight event and update facade when onUpdateShouldOverrideCa is called', () => {
      component.onUpdateShouldOverrideCa(true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsAmbientTemperatureManual: true,
      });
      expect(cableFacade.updateShouldOverrideCa).toHaveBeenCalledWith(true);
    });

    it('should send Gainsight event and update details validation errors when onUpdateShouldOverrideCa is called with false parameter', () => {
      component.onUpdateShouldOverrideCa(false);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsAmbientTemperatureManual: false,
      });
      expect(cableFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(true, temperatureInputName, caInputName);
      expect(cableFacade.updateShouldOverrideCa).toHaveBeenCalledWith(false);
    });
  });
});
