import { TestBed } from '@angular/core/testing';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { hot } from 'jest-marbles';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedGraphicalTakeoffSettingsStateService', () => {
  let featureFlagsApiStub;

  beforeEach(() => {
    featureFlagsApiStub = <any>{
      featureFlagData$: of(),
      isEUContent$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffSettingsStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      ],
    });
  });

  describe('enableAddersElevationFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableAddersElevationFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
