import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedGraphicalTakeoffSettingsStateService', () => {
  const featureFlagsApi = <any>{
    featureFlagData$: of(),
    isEUContent$: of(),
  };
  const symbolpointsFacadeStub = {
    allSymbolPoints$: of(),
    loadSymbolPoints() {},
    allSelectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() {},
    saveSelectedSymbolPointIds() {},
  };

  const applicationSettingsFacadeStub = {
    applicationSettings$: of(),
  };

  const sharedUserSettingsFacadeStub = {
    userSettings$: of(),
    IsUserSettingsLoaded$: of(true),
    saveUserSettings() {},
    updateUserSettings() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffSettingsStateService,
        { provide: SymbolPointsFacade, useFactory: () => symbolpointsFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: SharedUserSettingsFacade, useFactory: () => sharedUserSettingsFacadeStub },
      ],
    });
  });

  describe('enableAddersElevationFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacadeStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableAddersElevationFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
