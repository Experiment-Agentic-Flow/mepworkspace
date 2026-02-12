import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableNeutralConductorSizingUi } from './cable-neutral-conductor-sizing.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, CableNeutral, NeutralSizeConductorOptions, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';
import { EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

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
    neutralCableSizeIdSignal: signal<number | undefined>(undefined),
    projectIdSignal: signal<string | undefined>('proj1'),
    cableIdSignal: signal<string | undefined>('cable1'),
    reducedNeutralSizeUpdated: jest.fn(),
  }
  let aptrinsicService : jest.Mocked<AptrinsicService>;

  beforeEach(async () => {

    aptrinsicService = {
        aptrinsicTrack: jest.fn()
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [CableNeutralConductorSizingUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection()
      ]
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

  it('should send Gainsight event when user selects a new size in Manual mode', () => {

    // Arrange
    (component as any).projectId = 'proj1';
    (component as any).cableId = 'cable1';

    const event = { value: 10 } as any;
    const setting: CableNeutral = {
      reducedNeutral: ReducedNeutral.Manual,
      reducedNeutralSizeId: 9
    };
    const opts: NeutralSizeConductorOptions = {
      reducedNeutralSizeId: {
        availableOptions: [
          { value: 9, displayValue: '50 mm²', available: true, notAvailableReason: '' },
          { value: 10, displayValue: '70 mm²', available: true, notAvailableReason: '' }
        ],
        available: true,
        notAvailableReason: ''
      }
    } as any;
    const spyReducedNeutralSizeUpdated= jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

    // Set current state to 9 (old value)
    component.currentStateNeutralSizeSignal = signal<number | undefined>(9);

    // Act
    component.onUpdateReducedNeutralSize(event, setting, opts);

    // Assert
    expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED, {
      ProjectId: 'proj1',
      CableId: 'cable1',
      NewSize: '70 mm²',
      OldSize: '50 mm²',
      Mode: 'Manual'
    });
    expect(spyReducedNeutralSizeUpdated).toHaveBeenCalledWith(10);
  });

  it('onUpdateReducedNeutralSize should early return if setting or opts are undefined', () => {

    const spyReducedNeutralSizeUpdated= jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

    component.onUpdateReducedNeutralSize({} as any, undefined, undefined);
    component.onUpdateReducedNeutralSize({} as any, null, null);
    component.onUpdateReducedNeutralSize({} as any, {} as any, undefined);
    expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
    expect(spyReducedNeutralSizeUpdated).not.toHaveBeenCalled();
  });
  
  it('should not send Gainsight event when mode is not Manual', () => {
    
    // Arrange
    (component as any).projectId = 'proj1';
    (component as any).cableId = 'cable1';

    const event = { value: 10 } as any;
    const setting: CableNeutral = { reducedNeutral: ReducedNeutral.Auto } as any;
    const opts: NeutralSizeConductorOptions = {
        availableOptions: 
        [
          { value: 9, displayValue: '50 mm²', available: true, notAvailableReason: '' },
          { value: 10, displayValue: '70 mm²', available: true, notAvailableReason: '' }
        ]} as any;
    const spyReducedNeutralSizeUpdated= jest.spyOn(cableFacade, 'reducedNeutralSizeUpdated');

    // Set current state to 9 (old value)
    component.currentStateNeutralSizeSignal = signal<number | undefined>(9);

    // Act
    component.onUpdateReducedNeutralSize(event, setting, opts);

    // Assert
    expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
    expect(spyReducedNeutralSizeUpdated).not.toHaveBeenCalled();
  });
});
