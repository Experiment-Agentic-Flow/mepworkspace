import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableNeutralConductorSizingUi } from './cable-neutral-conductor-sizing.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, CableNeutral, NeutralSizeConductorOptions, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableNeutralConductorSizingUi', () => {
  let component: CableNeutralConductorSizingUi;
  let fixture: ComponentFixture<CableNeutralConductorSizingUi>;
  let neutralSizing: CableNeutral = {
    reducedNeutral: ReducedNeutral.Auto,
    reducedNeutralSizeId: 6
  }
  let neutralSizingOpts: NeutralSizeConductorOptions = {
    reducedNeutral: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    reducedNeutralSizeId: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    showReducedNeutralSizeSettings: false
  }
  let cableFacade: Partial<CableFacade> = {
    neutralSizeSetting$: of(neutralSizing),
    fetchedCableNeutralSettingOptions$: of(neutralSizingOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableNeutralConductorSizingUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{ provide: CableFacade, useValue: cableFacade },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableNeutralConductorSizingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getDisplayedSelectedSizeId should return matched option value for Auto/Double', () => {
    const setting: CableNeutral = {
      reducedNeutral: ReducedNeutral.Auto,
      reducedNeutralSizeId: 6
    };
    const opts: NeutralSizeConductorOptions = {
      reducedNeutral: {
        availableOptions: [],
        available: true,
        notAvailableReason: ''
      },
      reducedNeutralSizeId: {
        availableOptions: [
          { value: 9, displayValue: '50 mm', available: true, notAvailableReason: ''},
          { value: 10, displayValue: '70 mm', available: true, notAvailableReason: ''},
          { value: 11, displayValue: '95 mm', available: true, notAvailableReason: ''}
        ],
        available: true,
        notAvailableReason: '' 
      },
      calculatedNeutralSize: 70,
      showReducedNeutralSizeSettings: true
    };

    // Should match the option with displayValue "70 mm" and return its value (10)
    const result = component.getDisplayedSelectedSizeId(setting, opts);
    expect(result).toBe(10);
  });

  it('getDisplayedSelectedSizeId should return reducedNeutralSizeId for Manual', () => {
    const setting: CableNeutral = {
      reducedNeutral: ReducedNeutral.Manual,
      reducedNeutralSizeId: 11
    };
    const opts: NeutralSizeConductorOptions = {
      reducedNeutral: {
        availableOptions: [],
        available: true,
        notAvailableReason: ''
      },
      reducedNeutralSizeId: {
        availableOptions: [
          { value: 9, displayValue: '50 mm', available: true,  notAvailableReason: '' },
          { value: 10, displayValue: '70 mm', available: true,  notAvailableReason: '' },
          { value: 11, displayValue: '95 mm', available: true,  notAvailableReason: '' }
        ],
        available: true,
        notAvailableReason: ''
      },
      calculatedNeutralSize: 70,
      showReducedNeutralSizeSettings: true
    };

    // Should return the setting's reducedNeutralSizeId directly
    const result = component.getDisplayedSelectedSizeId(setting, opts);
    expect(result).toBe(11);
  });

  it('getDisplayedSelectedSizeId should return -1 if setting or opts are undefined', () => {
    expect(component.getDisplayedSelectedSizeId(undefined, undefined)).toBe(-1);
    expect(component.getDisplayedSelectedSizeId(null, null)).toBe(-1);
    expect(component.getDisplayedSelectedSizeId({} as any, undefined)).toBe(-1);
  });

  it('should return reducedNeutralSizeId when matchedSizeOption is null', () => {
    const setting: CableNeutral = {
      reducedNeutral: ReducedNeutral.Auto,
      reducedNeutralSizeId: 42
    } as any;
    const opts: NeutralSizeConductorOptions = {
      reducedNeutralSizeId: {
        availableOptions: [
          { value: 9, displayValue: '50 mm', available: true },
          { value: 10, displayValue: '70 mm', available: true }
        ]
      } as any,
      // No match in availableOptions
      calculatedNeutralSize: 999
    } as any;

    const result = component.getDisplayedSelectedSizeId(setting, opts);
    expect(result).toBe(42);
  });
});
