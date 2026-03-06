import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CableFacade,
  InGroundProperties,
  InGroundPropertiesOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  ElectableNumberWithOptions,
  NumberWithOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { defNumberOptions } from '../../../test-setup';
import { CableSoilThermalResistivityUi } from './cable-soil-thermal-resistivity.ui';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableSoilThermalResistivityUi', () => {
  let component: CableSoilThermalResistivityUi;
  let fixture: ComponentFixture<CableSoilThermalResistivityUi>;
  let inGrdProp: InGroundProperties = {
    depthOfLay: 0,
    shouldOverrideCd: false,
    overrideCd: 0,
    soilThermalResistivity: 0,
    shouldOverrideCs: false,
    overrideCs: 0,
  };

  let inGrdOpts: InGroundPropertiesOptions = {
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
      additionalInfo: '',
    },
    shouldOverrideCd: {
      available: false,
      notAvailableReason: '',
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
      additionalInfo: '',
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
      additionalInfo: '',
    },
    shouldOverrideCs: {
      available: false,
      notAvailableReason: '',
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
      additionalInfo: '',
    },
    soilThermalResistivitySelOptions: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    calculatedCs: 0,
    showSoilResistivityDropDown: false,
  };

  let cableFacade: Partial<CableFacade> = {
    inGroudProperties$: of(inGrdProp),
    fetchedInGroundPropertiesOptions$: of(inGrdOpts),
    fetchedCalculatedCs$: of(0.567),
    inputEnabledSignal: signal(true),
    soilThermalResistivityWithOptionsSignal: signal<NumberWithOptions>({ value: 1, options: defNumberOptions }),
    updateDetailsValidationErrors: jest.fn(),
    overrideCsWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    updateShouldOverrideCs: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;
  const validationGroup = 'SoilThermalResistivity';
  const csInputName: string = 'cs';

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableSoilThermalResistivityUi,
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

    fixture = TestBed.createComponent(CableSoilThermalResistivityUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onUpdateShouldOverrideCs', () => {
    it('should send Gainsight event and update facade when onUpdateShouldOverrideCs is called', () => {
      component.onUpdateShouldOverrideCs(true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsSoilThermalResistivityManual: true,
      });
      expect(cableFacade.updateShouldOverrideCs).toHaveBeenCalledWith(true);
    });

    it('should send Gainsight event and update details validation errors when onUpdateShouldOverrideCs is called with false parameter', () => {
      component.onUpdateShouldOverrideCs(false);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsSoilThermalResistivityManual: false,
      });
      expect(cableFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(true, validationGroup, csInputName);
      expect(cableFacade.updateShouldOverrideCs).toHaveBeenCalledWith(false);
    });
  });
});
