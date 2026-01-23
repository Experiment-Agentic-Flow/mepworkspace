import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { UserAccessLevelFacade } from './user-access-level.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ALLOW_TID_USERS_WITHOUT_LICENSE } from '@hcworkspace/vendorweb3d/shared/tokens';

describe('UserAccessLevelFacade', () => {
  let facade: UserAccessLevelFacade;
  let mockAuthenticateFacade: {
    validAuthentication$: BehaviorSubject<boolean>;
    userId$: BehaviorSubject<string | null>;
  };
  let mockLicenseFacade: {
    licenseCheckedOut$: BehaviorSubject<boolean>;
  };
  let allowTIDWithoutLicense: boolean;

  beforeEach(() => {
    mockAuthenticateFacade = {
      validAuthentication$: new BehaviorSubject<boolean>(false),
      userId$: new BehaviorSubject<string | null>(null),
    };

    mockLicenseFacade = {
      licenseCheckedOut$: new BehaviorSubject<boolean>(false),
    };

    allowTIDWithoutLicense = true; // Default feature flag value

    TestBed.configureTestingModule({
      providers: [
        UserAccessLevelFacade,
        { provide: MepAuthenticateFacade, useValue: mockAuthenticateFacade },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        { provide: ALLOW_TID_USERS_WITHOUT_LICENSE, useFactory: () => allowTIDWithoutLicense },
      ],
    });

    facade = TestBed.inject(UserAccessLevelFacade);
  });

  describe('hasExtendedAccess$', () => {
    it('should return true when user is authenticated and has license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockLicenseFacade.licenseCheckedOut$.next(true);

      facade.hasExtendedAccess$.subscribe((hasExtendedAccess) => {
        expect(hasExtendedAccess).toBe(true);
        done();
      });
    });

    it('should return false when user is authenticated but has no license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.hasExtendedAccess$.subscribe((hasExtendedAccess) => {
        expect(hasExtendedAccess).toBe(false);
        done();
      });
    });

    it('should return false when user is not authenticated but has license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(false);
      mockLicenseFacade.licenseCheckedOut$.next(true);

      facade.hasExtendedAccess$.subscribe((hasExtendedAccess) => {
        expect(hasExtendedAccess).toBe(false);
        done();
      });
    });

    it('should return false when user is not authenticated and has no license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(false);
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.hasExtendedAccess$.subscribe((hasExtendedAccess) => {
        expect(hasExtendedAccess).toBe(false);
        done();
      });
    });
  });

  describe('hasBasicAccess$', () => {
    describe('when feature flag is enabled', () => {
      beforeEach(() => {
        allowTIDWithoutLicense = true;
        // Recreate facade with updated feature flag
        facade = TestBed.inject(UserAccessLevelFacade);
      });

      it('should return true when user is authenticated with TID but has no license', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(true);
          done();
        });
      });

      it('should return false when user is authenticated with TID and has license', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(true);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is not authenticated', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(false);
        mockAuthenticateFacade.userId$.next(null);
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is authenticated but has no userId', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(true);
        mockAuthenticateFacade.userId$.next(null);
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is authenticated with empty userId', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(true);
        mockAuthenticateFacade.userId$.next('');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(false);
          done();
        });
      });
    });

    describe('when feature flag is disabled', () => {
      beforeEach(() => {
        allowTIDWithoutLicense = false;
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
          providers: [
            UserAccessLevelFacade,
            { provide: MepAuthenticateFacade, useValue: mockAuthenticateFacade },
            { provide: LicenseFacade, useValue: mockLicenseFacade },
            { provide: ALLOW_TID_USERS_WITHOUT_LICENSE, useValue: false },
          ],
        });
        facade = TestBed.inject(UserAccessLevelFacade);
      });

      it('should return false even when user is authenticated with TID but has no license', (done) => {
        mockAuthenticateFacade.validAuthentication$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasBasicAccess$.subscribe((hasBasicAccess) => {
          expect(hasBasicAccess).toBe(false);
          done();
        });
      });
    });
  });

  describe('authenticationState$', () => {
    it('should return correct combined state when user has extended access', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasBasicAccess: false,
          hasExtendedAccess: true,
          isAuthenticated: true,
        });
        done();
      });
    });

    it('should return correct combined state when user is authenticated with TID but no license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasBasicAccess: true,
          hasExtendedAccess: false,
          isAuthenticated: true,
        });
        done();
      });
    });

    it('should return correct combined state when user is not authenticated', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(false);
      mockAuthenticateFacade.userId$.next(null);
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasBasicAccess: false,
          hasExtendedAccess: false,
          isAuthenticated: false,
        });
        done();
      });
    });

    it('should emit synchronized values when all three properties change simultaneously', (done) => {
      const emissions: Array<{
        hasBasicAccess: boolean;
        hasExtendedAccess: boolean;
        isAuthenticated: boolean;
      }> = [];

      facade.authenticationState$.subscribe((state) => {
        emissions.push(state);
      });

      // Trigger changes that affect all observables
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      // Wait for all emissions to settle
      setTimeout(() => {
        // First emission: initial state
        expect(emissions[0]).toEqual({
          hasBasicAccess: false,         
          hasExtendedAccess: false,
          isAuthenticated: false,
        });

        // Final emission: after all changes
        const finalEmission = emissions[emissions.length - 1];
        expect(finalEmission).toEqual({
          hasBasicAccess: false,
          hasExtendedAccess: true,
          isAuthenticated: true,
        });
        done();
      }, 0);
    });

    it('should guarantee atomic synchronization - all three values from same emission', () => {
      const emissions: Array<{
        hasBasicAccess: boolean;
        hasExtendedAccess: boolean;
        isAuthenticated: boolean;
      }> = [];

      facade.authenticationState$.subscribe((state) => {
        emissions.push(state);

        // Verify logically impossible states never occur:
        // 1. Cannot have extended access without being authenticated
        if (state.hasExtendedAccess) {
          expect(state.isAuthenticated).toBe(true);
        }

        // 2. Cannot have both extended access and basic access
        expect(state.hasExtendedAccess && state.hasBasicAccess).toBe(false);

        // 3. Cannot have basic access without being authenticated
        if (state.hasBasicAccess) {
          expect(state.isAuthenticated).toBe(true);
        }
      });

      // Scenario 1: Extended access (authenticated + license)
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      // Scenario 2: Unlicensed TID access (authenticated + no license)
      mockLicenseFacade.licenseCheckedOut$.next(false);

      // Scenario 3: No access
      mockAuthenticateFacade.validAuthentication$.next(false);

      // Just verify we had emissions and no assertion failures occurred
      expect(emissions.length).toBeGreaterThan(0);
    });

    it('should handle transition from extended access to unlicensed TID access', (done) => {
      const emissions: Array<{
        hasBasicAccess: boolean;
        hasExtendedAccess: boolean;
        isAuthenticated: boolean;
      }> = [];

      facade.authenticationState$.subscribe((state) => {
        emissions.push(state);
      });

      // User logs in with license
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      // License expires
      mockLicenseFacade.licenseCheckedOut$.next(false);

      // Initial state (first emission)
      expect(emissions[0]).toEqual({
        hasBasicAccess: false,
        hasExtendedAccess: false,
        isAuthenticated: false,
      });

      // Find the emission with extended access
      const extendedAccessEmission = emissions.find(
        (e) => e.hasExtendedAccess && e.isAuthenticated && !e.hasBasicAccess
      );
      expect(extendedAccessEmission).toBeDefined();
      expect(extendedAccessEmission).toEqual({
        hasBasicAccess: false,
        hasExtendedAccess: true,
        isAuthenticated: true,
      });

      // Final state: basic access
      const finalEmission = emissions[emissions.length - 1];
      expect(finalEmission).toEqual({
        hasBasicAccess: true,
        hasExtendedAccess: false,
        isAuthenticated: true,
      });

      done();
    });

    it('should handle user logout - transition from authenticated to not authenticated', (done) => {
      let finalState: {
        hasBasicAccess: boolean;
        hasExtendedAccess: boolean;
        isAuthenticated: boolean;
      } | null = null;

      facade.authenticationState$.subscribe((state) => {
        finalState = state;
      });

      // User logs in with license
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      // Verify authenticated state
      expect(finalState).toEqual({
        hasBasicAccess: false,
        hasExtendedAccess: true,
        isAuthenticated: true,
      });

      // User logs out
      mockAuthenticateFacade.validAuthentication$.next(false);
      mockAuthenticateFacade.userId$.next(null);
      mockLicenseFacade.licenseCheckedOut$.next(false);

      expect(finalState).toEqual({
        hasBasicAccess: false,
        hasExtendedAccess: false,
        isAuthenticated: false,
      });
      done();
    });
  });
});
