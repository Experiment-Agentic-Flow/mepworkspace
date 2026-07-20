import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableNeutralConductorSizingUi } from './cable-neutral-conductor-sizing.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableFacade,
  CableNeutral,
  NeutralSizeConductorOptions,
  ReducedNeutral,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableNeutralConductorSizingUi', () => {
  let component: CableNeutralConductorSizingUi;
  let fixture: ComponentFixture<CableNeutralConductorSizingUi>;
  let neutralSizing: CableNeutral = {
    reducedNeutral: ReducedNeutral.Auto,
    reducedNeutralSizeId: 6,
  };
  let neutralSizingOpts: NeutralSizeConductorOptions = {
    reducedNeutral: {
      availableOptions: [],
      available: true,
      notAvailableReason: '',
    },
    reducedNeutralSizeId: {
      availableOptions: [],
      available: true,
      notAvailableReason: '',
    },
    showReducedNeutralSizeSettings: false,
  };
  let cableFacade: Partial<CableFacade> = {
    neutralSizeSetting$: of(neutralSizing),
    fetchedCableNeutralSettingOptions$: of(neutralSizingOpts),
    inputEnabledSignal: signal(true),
    neutralCableSizeIdSignal: signal<number | undefined>(undefined),
    projectIdSignal: signal<string | undefined>('proj1'),
    cableIdSignal: signal<string | undefined>('cable1'),
    reducedNeutralSizeUpdated: jest.fn(),
    reducedNeutralMethodUpdated: jest.fn(),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
      aptrinsicSetGlobalContext: jest.fn((ctx) => ctx),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableNeutralConductorSizingUi,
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

    fixture = TestBed.createComponent(CableNeutralConductorSizingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  describe('getDisplayedSelectedSizeId', () => {
    it('should return matched option value for Auto/Double', () => {
      const setting: CableNeutral = {
        reducedNeutral: ReducedNeutral.Auto,
        reducedNeutralSizeId: 6,
      };
      const opts: NeutralSizeConductorOptions = {
        reducedNeutral: {
          availableOptions: [],
          available: true,
          notAvailableReason: '',
        },
        reducedNeutralSizeId: {
          availableOptions: [
            { value: 9, size: 50, displayValue: '50 mm²', available: true, notAvailableReason: '' },
            { value: 10, size: 70, displayValue: '70 mm²', available: true, notAvailableReason: '' },
            { value: 11, size: 95, displayValue: '95 mm²', available: true, notAvailableReason: '' },
          ],
          available: true,
          notAvailableReason: '',
        },
        calculatedNeutralSize: 70,
        showReducedNeutralSizeSettings: true,
      };

      // Should match the option with displayValue "70 mm" and return its value (10)
      const result = component.getDisplayedSelectedSizeId(setting, opts);
      expect(result).toBe(10);
    });

    it('should return reducedNeutralSizeId for Manual', () => {
      const setting: CableNeutral = {
        reducedNeutral: ReducedNeutral.Manual,
        reducedNeutralSizeId: 11,
      };
      const opts: NeutralSizeConductorOptions = {
        reducedNeutral: {
          availableOptions: [],
          available: true,
          notAvailableReason: '',
        },
        reducedNeutralSizeId: {
          availableOptions: [
            { value: 9, size: 50, displayValue: '50 mm²', available: true, notAvailableReason: '' },
            { value: 10, size: 70, displayValue: '70 mm²', available: true, notAvailableReason: '' },
            { value: 11, size: 95, displayValue: '95 mm²', available: true, notAvailableReason: '' },
          ],
          available: true,
          notAvailableReason: '',
        },
        calculatedNeutralSize: 70,
        showReducedNeutralSizeSettings: true,
      };

      // Should return the setting's reducedNeutralSizeId directly
      const result = component.getDisplayedSelectedSizeId(setting, opts);
      expect(result).toBe(11);
    });

    it('should return -1 if setting or opts are undefined', () => {
      expect(component.getDisplayedSelectedSizeId(undefined, undefined)).toBe(-1);
      expect(component.getDisplayedSelectedSizeId(null, null)).toBe(-1);
      expect(component.getDisplayedSelectedSizeId({} as any, undefined)).toBe(-1);
    });

    it('should return reducedNeutralSizeId when matchedSizeOption is null', () => {
      const setting: CableNeutral = {
        reducedNeutral: ReducedNeutral.Auto,
        reducedNeutralSizeId: 42,
      } as any;
      const opts: NeutralSizeConductorOptions = {
        reducedNeutralSizeId: {
          availableOptions: [
            { value: 9, size: 50, displayValue: '50 mm²', available: true },
            { value: 10, size: 70, displayValue: '70 mm²', available: true },
          ],
        } as any,
        // No match in availableOptions
        calculatedNeutralSize: 999,
      } as any;

      const result = component.getDisplayedSelectedSizeId(setting, opts);
      expect(result).toBe(42);
    });
  });
  describe('onUpdateReducedNeutralSize', () => {
    it('should send Gainsight event when user selects a new size in Manual mode', () => {
      // Arrange
      const event = { value: 10 } as any;
      const setting: CableNeutral = {
        reducedNeutral: ReducedNeutral.Manual,
        reducedNeutralSizeId: 9,
      };
      const opts: NeutralSizeConductorOptions = {
        reducedNeutralSizeId: {
          availableOptions: [
            { value: 9, size: 50, displayValue: '50 mm²', available: true, notAvailableReason: '' },
            { value: 10, size: 70, displayValue: '70 mm²', available: true, notAvailableReason: '' },
          ],
          available: true,
          notAvailableReason: '',
        },
      } as any;
      const spyReducedNeutralSizeUpdated = jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

      // Set current state to 9 (old value)
      component.currentStateNeutralSizeSignal = signal<number | undefined>(9);

      // Act
      component.onUpdateReducedNeutralSize(event, setting, opts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'cable1',
        NewNeutralSize: '70 mm²',
        OldNeutralSize: '50 mm²',
        NeutralSizeMethod: 'Manual',
      });
      expect(spyReducedNeutralSizeUpdated).toHaveBeenCalledWith(10);
    });

    it('should early return if setting or opts are undefined', () => {
      const spyReducedNeutralSizeUpdated = jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

      component.onUpdateReducedNeutralSize({} as any, undefined, undefined);
      component.onUpdateReducedNeutralSize({} as any, null, null);
      component.onUpdateReducedNeutralSize({} as any, {} as any, undefined);
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(spyReducedNeutralSizeUpdated).not.toHaveBeenCalled();
    });

    it('should not send Gainsight event when mode is not Manual', () => {
      // Arrange
      const event = { value: 10 } as any;
      const setting: CableNeutral = { reducedNeutral: ReducedNeutral.Auto } as any;
      const opts: NeutralSizeConductorOptions = {
        availableOptions: [
          { value: 9, size: 50, displayValue: '50 mm²', available: true, notAvailableReason: '' },
          { value: 10, size: 70, displayValue: '70 mm²', available: true, notAvailableReason: '' },
        ],
      } as any;
      const spyReducedNeutralSizeUpdated = jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

      // Set current state to 9 (old value)
      component.currentStateNeutralSizeSignal = signal<number | undefined>(9);

      // Act
      component.onUpdateReducedNeutralSize(event, setting, opts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(spyReducedNeutralSizeUpdated).not.toHaveBeenCalled();
    });
  });

  describe('onUpdateReducedNeutral', () => {
    it.each`
      value                    | shouldTrack | expectedMethod
      ${ReducedNeutral.Auto}   | ${true}     | ${'Auto'}
      ${ReducedNeutral.Double} | ${true}     | ${'Double'}
      ${ReducedNeutral.Manual} | ${false}    | ${'Manual'}
    `('should handle value $value (shouldTrack: $shouldTrack)', ({ value, shouldTrack, expectedMethod }) => {
      // Arrange
      const event = { value } as any;

      // Act
      component.onUpdateReducedNeutral(event);

      // Assert
      if (shouldTrack) {
        expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
          EVENT_ED_COMPONENT_CHANGE_CABLE,
          expect.objectContaining({
            ComponentId: 'cable1',
            NewNeutralSize: '',
            OldNeutralSize: '',
            NeutralSizeMethod: expectedMethod,
          })
        );
      } else {
        expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      }
      expect(cableFacade.reducedNeutralMethodUpdated).toHaveBeenCalledWith(value);
    });
  });
});
