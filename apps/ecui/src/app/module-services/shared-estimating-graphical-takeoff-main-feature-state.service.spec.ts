import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService } from './shared-estimating-graphical-takeoff-main-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';

describe('SharedEstimatingGraphicalTakeoffMainFeatureStateService', () => {
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of({
        canvasSettings: {
          canvasWidth: 100,
          canvasHeight: 100,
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
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi }
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    expect(service).toBeTruthy();
  });
  
  it('Should call canDeleteLinkedAnnotations to toBeFalsy', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    service.canDeleteLinkedAnnotations();

    expect(service.canDeleteLinkedAnnotations()).toBeFalsy();
  });

  it('Should get canvas settings from the sharedGraphicalTakeoffSettingsStateService', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    const emits = [];

    service.canvasSettings$.subscribe((canvasSettings) => emits.push(canvasSettings));

    expect(emits[0]).toEqual({
      canvasWidth: 100,
      canvasHeight: 100,
    });
  });

  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });

        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

        expect(service.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

});

