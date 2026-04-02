import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ElectableNumberWithOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { defNumberOptions, soilThermalResistivityNumberOptions } from '../../../test-setup';
import { CableSoilThermalResistivityUi } from './cable-soil-thermal-resistivity.ui';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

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
    updateDetailsValidationErrors: jest.fn(),
    overrideCsWithOptionsSignal: signal<ElectableNumberWithOptions>({value: 15, options: defNumberOptions, elected: false}),
    updateShouldOverrideCs: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  }
  let aptrinsicService: jest.Mocked<AptrinsicService>;
  const validationGroup = 'SoilThermalResistivity';
  const csInputName: string = 'cs';

  beforeEach(async () => {

    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [CableSoilThermalResistivityUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers : [
        {provide: CableFacade, useValue: cableFacade},
        {provide: AptrinsicService, useValue: aptrinsicService},
        provideZoneChangeDetection()
      ]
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
        IsSoilThermalResistivityManual: true });
      expect(cableFacade.updateShouldOverrideCs).toHaveBeenCalledWith(true);
    });

    it('should send Gainsight event and update details validation errors when onUpdateShouldOverrideCs is called with false parameter', () => {
      component.onUpdateShouldOverrideCs(false);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsSoilThermalResistivityManual: false });
      expect(cableFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(true, validationGroup, csInputName);
      expect(cableFacade.updateShouldOverrideCs).toHaveBeenCalledWith(false);
    });
  });

  describe('checkIfSoilThermalResistivityValid', () => {

    it('should return true when value is within range and not dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(1.5, soilThermalResistivityNumberOptions, false)).toBe(true);
    });

    it('should return false when value exceeds max and not dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(3, soilThermalResistivityNumberOptions, false)).toBe(false);
    });

    it('should return false when value is below min and not dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(0.5, soilThermalResistivityNumberOptions, false)).toBe(false);
    });

    it('should return false when value is null and not dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(null, soilThermalResistivityNumberOptions, false)).toBe(false);
    });

    it('should return true when value exceeds max but is dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(3, soilThermalResistivityNumberOptions, true)).toBe(true);
    });

    it('should return true when value is below min but is dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(0.5, soilThermalResistivityNumberOptions, true)).toBe(true);
    });

    it('should return false when value is null in dropdown mode', () => {
      expect(component.checkIfSoilThermalResistivityValid(null, soilThermalResistivityNumberOptions, true)).toBe(false);
    });
  });

  describe('ngOnInit with dropdown mode', () => {
    it('should skip min/max validation when showSoilResistivityDropDown is true', async () => {
      const dropdownOpts: InGroundPropertiesOptions = {
        ...inGrdOpts,
        showSoilResistivityDropDown: true,
        soilThermalResistivity: soilThermalResistivityNumberOptions
      };

      const dropdownFacade: Partial<CableFacade> = {
        ...cableFacade,
        fetchedInGroundPropertiesOptions$: of(dropdownOpts),
        soilThermalResistivityWithOptionsSignal: signal<NumberWithOptions>({
          value: 3,
          options: dropdownOpts.soilThermalResistivity
        }),
        updateDetailsValidationErrors: jest.fn(),
      };

      await TestBed.resetTestingModule().configureTestingModule({
        imports: [CableSoilThermalResistivityUi, TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
        providers: [
          { provide: CableFacade, useValue: dropdownFacade },
          { provide: AptrinsicService, useValue: aptrinsicService },
          provideZoneChangeDetection()
        ]
      }).compileComponents();

      const dropdownFixture = TestBed.createComponent(CableSoilThermalResistivityUi);
      dropdownFixture.detectChanges();

      expect(dropdownFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(
        true, validationGroup, 'soilThermalResistivity'
      );
    });

    it('should report validation error when not dropdown and value exceeds max', async () => {
      const inputFacade: Partial<CableFacade> = {
        ...cableFacade,
        fetchedInGroundPropertiesOptions$: of({ ...inGrdOpts, showSoilResistivityDropDown: false }),
        soilThermalResistivityWithOptionsSignal: signal<NumberWithOptions>({
          value: 3,
          options: soilThermalResistivityNumberOptions
        }),
        updateDetailsValidationErrors: jest.fn(),
      };

      await TestBed.resetTestingModule().configureTestingModule({
        imports: [CableSoilThermalResistivityUi, TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
        providers: [
          { provide: CableFacade, useValue: inputFacade },
          { provide: AptrinsicService, useValue: aptrinsicService },
          provideZoneChangeDetection()
        ]
      }).compileComponents();

      const inputFixture = TestBed.createComponent(CableSoilThermalResistivityUi);
      inputFixture.detectChanges();

      expect(inputFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(
        false, validationGroup, 'soilThermalResistivity'
      );
    });
  });
});
