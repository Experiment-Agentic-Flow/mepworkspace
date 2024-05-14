import { TestBed } from '@angular/core/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { WorkbenchAssembliesFeatureStateService } from './workbench-assemblies-feature-state.service';

describe('WorkbenchAssembliesFeatureStateService', () => {
  let featureFlagsFacade: FeatureFlagsFacade;
  beforeEach(() => {
    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        WorkbenchAssembliesFeatureStateService,
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WorkbenchAssembliesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('featureFlag_CT_TrimbleCreatorReplacement$', () => {
    it('should provide the CT_TrimbleCreatorReplacement', () => {
      featureFlagsFacade.featureFlagData$ = hot('a', { a: { CT_TrimbleCreatorReplacement: true } });
      const subject = TestBed.inject(WorkbenchAssembliesFeatureStateService);

      expect(subject.featureFlag_CT_TrimbleCreatorReplacement$).toBeObservable(hot('a', { a: true }));
    });

    it('should provide false when the CT_TrimbleCreatorReplacement is not in the FF state', () => {
      featureFlagsFacade.featureFlagData$ = hot('a', { a: { } });
      const subject = TestBed.inject(WorkbenchAssembliesFeatureStateService);

      expect(subject.featureFlag_CT_TrimbleCreatorReplacement$).toBeObservable(hot('a', { a: false }));
    });
  });
});