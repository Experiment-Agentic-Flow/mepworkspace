import { TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService } from './shared-estimating-graphical-takeoff-main-feature-state.service';

describe('SharedEstimatingGraphicalTakeoffMainFeatureStateService', () => {
  let sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade, {
      graphicalTakeoffSettings$: of({
        canvasSettings: {
          canvasWidth: 100,
          canvasHeight: 100,
          polarSettings: {
            polarCountEnabled: false,
            angleInterval: 45,
          },
        },
      }),
    });

    featureFlagsApi = MockService(FeatureFlagsApiService, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: SharedGraphicalTakeoffSettingsFacade,
          useValue: sharedGraphicalTakeoffSettingsFacade,
        },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('Should get canvas settings from the sharedGraphicalTakeoffSettingsFacade', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    const emits = [];

    service.canvasSettings$.subscribe((canvasSettings) => emits.push(canvasSettings));

    expect(emits[0].canvasWidth).toEqual(100);
    expect(emits[0].canvasHeight).toEqual(100);
  });

  it('should ensureCanvasSettings', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    let canvasSettingsResult: CanvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(undefined);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();

    let emptySettings = {} as CanvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(emptySettings);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();

    let settings = defaultData.canvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(settings);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();
    expect(canvasSettingsResult).toEqual(settings);
  });
});
