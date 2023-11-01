import { TestBed } from '@angular/core/testing';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

describe('SharedEstimatingGraphicalTakeoffDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedEstimatingGraphicalTakeoffDataAccessStateService,
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: {
            userSettings$: of(),
          },
        },
        {
          provide: SymbolPointsFacade,
          useValue: {
            allSymbolPoints$: of(),
          },
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffDataAccessStateService);
    expect(service).toBeTruthy();
  });

  it('should assign renderSettings$ from performanceSettings in userSettings$', () => {
    const userSettings = {
      performanceSettings: {
        isKeepCaching: true,
      },
    };
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(userSettings);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffDataAccessStateService);

    service.renderSettings$.subscribe((renderSettings) => {
      expect(renderSettings).toEqual(<any>userSettings.performanceSettings);
    });
  });

  it('should assign renderSettings$ from defaultData', () => {
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffDataAccessStateService);

    service.renderSettings$.subscribe((renderSettings) => {
      expect(renderSettings).toEqual(defaultData.performanceSettings);
    });
  });

  it('should assign canvasSettings$ from canvasSettings in userSettings$', () => {
    const userSettings = {
      canvasSettings: {
        showOutline: true,
      },
    };
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(userSettings);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffDataAccessStateService);

    service.canvasSettings$.subscribe((canvasSettings) => {
      expect(canvasSettings).toEqual(<any>userSettings.canvasSettings);
    });
  });

  it('should assign canvasSettings$ from defaultData', () => {
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffDataAccessStateService);

    service.canvasSettings$.subscribe((canvasSettings) => {
      expect(canvasSettings).toEqual(defaultData.canvasSettings);
    });
  });
});
