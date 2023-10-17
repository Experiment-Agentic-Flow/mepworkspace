import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;
  featureDevBreadcrumbs$: Observable<boolean>;

  constructor(private readonly mepAuthenticationFacade: MepAuthenticateFacade, private licenseFacade: LicenseFacade) {
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.userName$ = this.mepAuthenticationFacade.userName$;

    this.headerText$ = of('');
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
  }

  logout() {
    // We don't have the logout functionality, but we still need "Navigation" and have to implement this method
  }

  getHeaderIcon() {
    return null;
  }
}
