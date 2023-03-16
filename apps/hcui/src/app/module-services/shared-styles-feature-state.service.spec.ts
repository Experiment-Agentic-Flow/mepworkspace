import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedStylesFeatureStateService } from './shared-styles-feature-state.service';

describe('SharedStylesFeatureStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureFlagData$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedStylesFeatureStateService, { provide: LicenseFacade, useFactory: () => licenseFacadeStub }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedStylesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('isIndustrySelectionEnabled$ should provide whether industry selection is enabled', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DEV_DiffLevelsStyles: true });

    const subject = TestBed.inject(SharedStylesFeatureStateService);
    subject.isIndustrySelectionEnabled$.subscribe((isIndustrySelectionEnabled) =>
      expect(isIndustrySelectionEnabled).toEqual(true)
    );
  });
});
