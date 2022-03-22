import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { StateService } from '@hcworkspace/shared/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from './../menu/menu-config-factory';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  menuOptions$: Observable<MenuOptions>;

  //using v2 licensing + application settings for hcui, should provided v3 for cxui or other new apps
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.name));

    this.showMyTrimbleAccountMenuLink$ = combineLatest([
      this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LMP)),
      this.applicationSettingsFacade.companySettings$,
    ]).pipe(
      map(([featureLMP, companySettings]) => {
        return !(featureLMP && companySettings.region === 'UK');
      })
    );

    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$,
      this.navigationFacade.isMenuTypeLoaded$,
      this.isAuthenticated$,
    ]).pipe(
      filter(([menuType, isLoaded, isAuthenticated]) => menuType && isLoaded && isAuthenticated),
      switchMap(([menuType, isLoaded, isAuthenticated]) => {
        console.log('isAuthenticated ' + isAuthenticated);
        return this.menuConfigFactory.getMenuOptions(menuType);
      })
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/LiveCountLogo.svg';
  }
}
