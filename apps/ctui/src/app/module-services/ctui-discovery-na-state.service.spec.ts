import { TestBed } from '@angular/core/testing';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { CtuiDiscoveryNAStateService } from './ctui-discovery-na-state.service';

describe('CtuiDiscoveryNAStateService', () => {
  let featureFlagsFacade: FeatureFlagsFacade;

  beforeEach(() => {
    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [CtuiDiscoveryNAStateService, { provide: FeatureFlagsFacade, useFactory: () => featureFlagsFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiDiscoveryNAStateService);
    expect(subject).toBeTruthy();
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should always be false - to be removed at a later date', () => {
        const featureFlagsFacadeStub = TestBed.inject(FeatureFlagsFacade) as FeatureFlagsFacade;
        featureFlagsFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(CtuiDiscoveryNAStateService);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: false }));
      })
    );
  });
});
