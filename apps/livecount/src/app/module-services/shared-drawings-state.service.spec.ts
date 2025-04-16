import { TestBed } from '@angular/core/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { SharedDrawingsStateService } from './shared-drawings-state.service';

describe('SharedDrawingsStateService', () => {
 
  let livecountConnectLicenseService: LivecountConnectLicenseService;

  beforeEach(() => {
    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });
   
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
      ],
    });
  });

  describe('enableTrimbleConnectProjects$', () => {
    [true, false].forEach((featureFlagValue) =>
      it(`should provide (${featureFlagValue}) based on feature flag`, () => {
        livecountConnectLicenseService.enableTrimbleConnectProjects$ = hot('a', {
          a: featureFlagValue,
        });

        const subject = TestBed.inject(SharedDrawingsStateService);

        expect(subject.enableTrimbleConnectProjects$).toBeObservable(hot('a', { a: featureFlagValue }));
      })
    );
  });
});
