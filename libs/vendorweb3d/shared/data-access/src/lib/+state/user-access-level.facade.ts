import { inject, Injectable } from "@angular/core";
import { combineLatest, map, Observable } from "rxjs";
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ALLOW_TID_USERS_WITHOUT_LICENSE } from "@hcworkspace/vendorweb3d/shared/tokens";

@Injectable({ providedIn: 'root' })
export class UserAccessLevelFacade  {
  
  private allowTIDWithoutLicense = inject(ALLOW_TID_USERS_WITHOUT_LICENSE);
  
  /**
   * User authenticated with Trimble ID but has no license (respects feature flag)
   */
  hasUnlicensedTIDAccess$: Observable<boolean>;
  
  /**
   * User has extended access (authenticated with Trimble ID AND has license)
   */
  hasExtendedAccess$: Observable<boolean>;
  
  /**
   * User is authenticated
   */
  isAuthenticated$: Observable<boolean>;

  /**
   * Combined authentication state for components
   */
  authenticationState$: Observable<{
    hasExtendedAccess: boolean;
    isAuthenticated: boolean;
    isAuthenticatedWithTIDButNoLicense: boolean;
  }>;

  constructor(
    private authenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade
  ) {
   
    this.isAuthenticated$ = this.authenticateFacade.validAuthentication$;
    
    //hasExtendedAccess (authenticated with Trimble ID + license) - using for Full Access
    this.hasExtendedAccess$ = combineLatest([
      this.authenticateFacade.validAuthentication$,
      this.licenseFacade.licenseCheckedOut$
    ]).pipe(
      map(([isAuthenticated, hasLicense]) => isAuthenticated && hasLicense)
    );
    
    // authenticated with Trimble ID but no license
    this.hasUnlicensedTIDAccess$ = combineLatest([
      this.authenticateFacade.isAuthenticated$,
      this.authenticateFacade.userId$,
      this.licenseFacade.licenseCheckedOut$
    ]).pipe(
      map(([isAuthenticated, userId, hasLicense]) => {
        const hasAuthWithTID = isAuthenticated && Boolean(userId);
        return this.allowTIDWithoutLicense && hasAuthWithTID && !hasLicense;
      })
    );
    
    // Combined state for convenience
    this.authenticationState$ = combineLatest([
      this.hasExtendedAccess$,
      this.isAuthenticated$,
      this.hasUnlicensedTIDAccess$
    ]).pipe(
      map(([hasExtendedAccess, isAuthenticated, isAuthWithTIDNoLicense]) => ({
        hasExtendedAccess,
        isAuthenticated,
        isAuthenticatedWithTIDButNoLicense: isAuthWithTIDNoLicense
      }))
    );
  }
}