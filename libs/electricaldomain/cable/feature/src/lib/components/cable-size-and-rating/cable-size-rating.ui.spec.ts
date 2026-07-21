import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSizeRatingUi } from '../cable-size-and-rating/cable-size-rating.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CableFacade,
  CableSize,
  CableSizeOptions,
  CableSizeSelectionOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableSizeRatingUi', () => {
  let component: CableSizeRatingUi;
  let fixture: ComponentFixture<CableSizeRatingUi>;
  let size: CableSize = {
    id: 20,
    isAuto: false,
  };

  let sizeOpts: CableSizeOptions = {
    id: {
      availableOptions: [
        {
          available: true,
          rating: 20,
          size: 200,
          value: 20,
        },
      ],
    },
    isAuto: {
      available: true,
      notAvailableReason: '',
    },
  };
  let cableFacade: Partial<CableFacade> = {
    size$: of(size),
    fetchedSizeOptions$: of(sizeOpts),
    inputEnabledSignal: signal(true),
    updateSizeIsAuto: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
    updateSizeId: jest.fn(),
    sizeIdSignal: signal<number | undefined>(undefined),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableSizeRatingUi,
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

    fixture = TestBed.createComponent(CableSizeRatingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return -1 if setting or opts is undefined', () => {
    expect(component.getDisplayedSelectedSizeId(undefined, undefined)).toBe(-1);
    expect(component.getDisplayedSelectedSizeId({} as CableSize, undefined)).toBe(-1);
    expect(component.getDisplayedSelectedSizeId(undefined, {} as CableSizeOptions)).toBe(-1);
  });

  it('should return auto size option value when isAuto and calculatedPhaseSize match', () => {
    const setting: CableSize = { id: 2, isAuto: true } as CableSize;
    const opts: CableSizeOptions = {
      id: {
        availableOptions: [
          { value: 1, size: 10, rating: 100, available: true },
          { value: 2, size: 16, rating: 120, available: true },
        ],
      } as CableSizeSelectionOptions,
      calculatedPhaseSize: 10,
    } as CableSizeOptions;

    expect(component.getDisplayedSelectedSizeId(setting, opts)).toBe(1);
  });

  it('should return setting.id if no auto size option matches calculatedPhaseSize', () => {
    const setting: CableSize = { id: 2, isAuto: true } as CableSize;
    const opts: CableSizeOptions = {
      id: {
        availableOptions: [
          { value: 1, size: 10, rating: 100, available: true },
          { value: 2, size: 16, rating: 120, available: true },
        ],
      } as CableSizeSelectionOptions,
      calculatedPhaseSize: 25,
    } as CableSizeOptions;

    expect(component.getDisplayedSelectedSizeId(setting, opts)).toBe(1);
  });

  it('should return setting.id when not auto', () => {
    const setting: CableSize = { id: 2, isAuto: false } as CableSize;
    const opts: CableSizeOptions = {
      id: {
        availableOptions: [
          { value: 1, size: 10, rating: 100, available: true },
          { value: 2, size: 16, rating: 120, available: true },
        ],
      } as CableSizeSelectionOptions,
      calculatedPhaseSize: 10,
    } as CableSizeOptions;

    expect(component.getDisplayedSelectedSizeId(setting, opts)).toBe(2);
  });

  it('should return first available option value when isAuto and calculatedPhaseSize is null', () => {
    const setting: CableSize = { id: 2, isAuto: true } as CableSize;
    const opts: CableSizeOptions = {
      id: {
        availableOptions: [
          { value: 1, size: 10, rating: 100, available: true },
          { value: 2, size: 16, rating: 120, available: true },
        ],
      } as CableSizeSelectionOptions,
      calculatedPhaseSize: null,
    } as CableSizeOptions;

    expect(component.getDisplayedSelectedSizeId(setting, opts)).toBe(1);
  });

  it('should return setting.id when isAuto and calculatedPhaseSize is null and no available options', () => {
    const setting: CableSize = { id: 1, isAuto: true } as CableSize;
    const opts: CableSizeOptions = {
      id: { availableOptions: [] } as CableSizeSelectionOptions,
      calculatedPhaseSize: null,
    } as CableSizeOptions;

    expect(component.getDisplayedSelectedSizeId(setting, opts)).toBe(1);
  });

  it('should send Gainsight event and update facade when onUpdateAuto is called', () => {
    const updateSizeIsAutoSpy = jest.spyOn(cableFacade, 'updateSizeIsAuto');

    component.onUpdateAuto(true);

    expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
      ComponentId: 'test-cable-id',
      IsSizingManual: true,
    });
    expect(updateSizeIsAutoSpy).toHaveBeenCalledWith(false);
  });

  describe('onUpdateSizeId', () => {
    it('should send Gainsight event when user selects a new size in Manual mode', () => {
      // Arrange
      const event = { value: 10 } as any;
      const setting: CableSize = { isAuto: false } as any;
      const opts: CableSizeOptions = {
        id: {
          availableOptions: [
            { value: 9, size: '50', available: true, rating: '50' },
            { value: 10, size: '70', available: true, rating: '70' },
          ],
        },
      } as any;

      // Set current state to 9 (old value)
      component.currentStateSizeIdSignal = signal<number | undefined>(9);

      // Act
      component.onUpdateSizeId(event, setting, opts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        NewRating: '70 A',
        NewSize: '70 mm²',
        OldRating: '50 A',
        OldSize: '50 mm²',
      });
      expect(cableFacade.updateSizeId).toHaveBeenCalledWith(10);
    });

    it('should early return if setting or opts are undefined', () => {
      component.onUpdateSizeId({} as any, undefined, undefined);
      component.onUpdateSizeId({} as any, null, null);
      component.onUpdateSizeId({} as any, {} as any, undefined);
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.updateSizeId).not.toHaveBeenCalled();
    });

    it('should not send Gainsight event when mode is not Manual', () => {
      // Arrange
      const event = { value: 10 } as any;
      const setting: CableSize = { isAuto: true } as any;
      const opts: CableSizeOptions = {
        id: {
          availableOptions: [
            { value: 9, size: '50', available: true, rating: '50' },
            { value: 10, size: '70', available: true, rating: '70' },
          ],
        },
      } as any;

      // Set current state to 9 (old value)
      component.currentStateSizeIdSignal = signal<number | undefined>(9);

      // Act
      component.onUpdateSizeId(event, setting, opts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.updateSizeId).not.toHaveBeenCalled();
    });

    it('should not send Gainsight event when there is no current state', () => {
      // Arrange
      const event = { value: 123 } as any;
      const setting: CableSize = { isAuto: false } as any;
      const opts: CableSizeOptions = {
        id: {
          availableOptions: [
            { value: 9, size: '50', available: true, rating: '50' },
            { value: 10, size: '70', available: true, rating: '70' },
          ],
        },
      } as any;
      jest.spyOn(component, 'currentStateSizeIdSignal').mockReturnValue(undefined);

      // Act
      component.onUpdateSizeId(event, setting, opts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.updateSizeId).not.toHaveBeenCalled();
    });
  });
});
