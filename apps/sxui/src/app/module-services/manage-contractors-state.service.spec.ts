import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { EMPTY, of } from 'rxjs';
import { ManageContractorsStateService } from './manage-contractors-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('Service: ManageContractorsStateService', () => {
  beforeEach(() => {
    const featureFlagsApiStub = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        ManageContractorsStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ManageContractorsStateService);
    expect(subject).toBeTruthy();
  });

  describe('isDistributorPortalEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { SX_DistributorPortal: value } });
        const subject = TestBed.inject(ManageContractorsStateService);
        expect(subject.isDistributorPortalEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
