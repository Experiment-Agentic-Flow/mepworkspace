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
    isAuthenticated$: BehaviorSubject<boolean>;
    userId$: BehaviorSubject<string | null>;
  };
  let mockLicenseFacade: {
    licenseCheckedOut$: BehaviorSubject<boolean>;
  };
  let allowTIDWithoutLicense: boolean;

  beforeEach(() => {
    mockAuthenticateFacade = {
      validAuthentication$: new BehaviorSubject<boolean>(false),
      isAuthenticated$: new BehaviorSubject<boolean>(false),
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

  describe('isAuthenticated$', () => {
    it('should return true when user is authenticated', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);

      facade.isAuthenticated$.subscribe((isAuthenticated) => {
        expect(isAuthenticated).toBe(true);
        done();
      });
    });

    it('should return false when user is not authenticated', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(false);

      facade.isAuthenticated$.subscribe((isAuthenticated) => {
        expect(isAuthenticated).toBe(false);
        done();
      });
    });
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

  describe('hasUnlicensedTIDAccess$', () => {
    describe('when feature flag is enabled', () => {
      beforeEach(() => {
        allowTIDWithoutLicense = true;
        // Recreate facade with updated feature flag
        facade = TestBed.inject(UserAccessLevelFacade);
      });

      it('should return true when user is authenticated with TID but has no license', (done) => {
        mockAuthenticateFacade.isAuthenticated$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(true);
          done();
        });
      });

      it('should return false when user is authenticated with TID and has license', (done) => {
        mockAuthenticateFacade.isAuthenticated$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(true);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is not authenticated', (done) => {
        mockAuthenticateFacade.isAuthenticated$.next(false);
        mockAuthenticateFacade.userId$.next(null);
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is authenticated but has no userId', (done) => {
        mockAuthenticateFacade.isAuthenticated$.next(true);
        mockAuthenticateFacade.userId$.next(null);
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(false);
          done();
        });
      });

      it('should return false when user is authenticated with empty userId', (done) => {
        mockAuthenticateFacade.isAuthenticated$.next(true);
        mockAuthenticateFacade.userId$.next('');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(false);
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
        mockAuthenticateFacade.isAuthenticated$.next(true);
        mockAuthenticateFacade.userId$.next('user123');
        mockLicenseFacade.licenseCheckedOut$.next(false);

        facade.hasUnlicensedTIDAccess$.subscribe((hasAccess) => {
          expect(hasAccess).toBe(false);
          done();
        });
      });
    });
  });

  describe('authenticationState$', () => {
    it('should return correct combined state when user has extended access', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.isAuthenticated$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(true);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasExtendedAccess: true,
          isAuthenticated: true,
          isAuthenticatedWithTIDButNoLicense: false,
        });
        done();
      });
    });

    it('should return correct combined state when user is authenticated with TID but no license', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(true);
      mockAuthenticateFacade.isAuthenticated$.next(true);
      mockAuthenticateFacade.userId$.next('user123');
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasExtendedAccess: false,
          isAuthenticated: true,
          isAuthenticatedWithTIDButNoLicense: true,
        });
        done();
      });
    });

    it('should return correct combined state when user is not authenticated', (done) => {
      mockAuthenticateFacade.validAuthentication$.next(false);
      mockAuthenticateFacade.isAuthenticated$.next(false);
      mockAuthenticateFacade.userId$.next(null);
      mockLicenseFacade.licenseCheckedOut$.next(false);

      facade.authenticationState$.subscribe((state) => {
        expect(state).toEqual({
          hasExtendedAccess: false,
          isAuthenticated: false,
          isAuthenticatedWithTIDButNoLicense: false,
        });
        done();
      });
    });
  });
});
