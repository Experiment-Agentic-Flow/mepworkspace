import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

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

  //using v2 licensing + application settings for hcui, should provided v3 for sxui or other new apps
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade
  ) {
    const featureFlagData$ = featureFlagsApi.featureFlagData$;
    const environmentFeatures = environment.features;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountName));

    this.showMyTrimbleAccountMenuLink$ = combineLatest([
      this.featureFlagsApi.featureLMP$,
      this.applicationSettingsFacade.applicationSettings$,
    ]).pipe(map(([featureLMP, companySettings]) => !(featureLMP && companySettings.region === 'UK')));

    this.myTrimbleAccountURI$ = combineLatest([this.featureFlagsApi.featureLMP$, this.featureFlagsApi.isEmsV4$]).pipe(
      map(([featureLMP, isEmsV4]) => {
        let myTrimbleURI = featureLMP ? environment.lmpURI : environment.ampURI;
        if (isEmsV4) {
          myTrimbleURI = environment.myTrimbleURI;
        }
        return myTrimbleURI;
      })
    );

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType, isLoaded]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
    this.headerText$ = of('');
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/trimble-estimation-mep-logo.svg';
  }
}
