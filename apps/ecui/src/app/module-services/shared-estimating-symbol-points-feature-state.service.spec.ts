import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SharedEstimatingSymbolPointsFeatureStateService } from './shared-estimating-symbol-points-feature-state.service';

describe('SharedEstimatingSymbolPointsFeatureStateService', () => {
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let licenseFacade: LicenseFacade;
  let service: SharedEstimatingSymbolPointsFeatureStateService;

  beforeEach(() => {
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      region$: EMPTY,
    });

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    service = TestBed.inject(SharedEstimatingSymbolPointsFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should set the region from applicationSettingsFacade', () => {
    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.region$ = hot('a', { a: Discriminator.US });

    const subject = TestBed.inject(SharedEstimatingSymbolPointsFeatureStateService);

    expect(subject.region$).toBeObservable(hot('a', { a: Discriminator.US }));
  });

  describe('enableCustomSymbolPointsFeature$', () => {
    [true, false].forEach((value) => {
      it(`should set the enableCustomSymbolPointsFeature to ${value}`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_CustomSymbolPoints: value } });

        service = TestBed.inject(SharedEstimatingSymbolPointsFeatureStateService);

        expect(service.enableCustomSymbolPointsFeature$).toBeObservable(hot('a', { a: value }));
      });
    });
  });
});
