import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { StateService } from '@hcworkspace/shared/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  isHeaderTextVisible$: Observable<boolean>;
  headerText$: Observable<string>;

  //using v2 licensing + application settings for hcui, should provided v3 for sxui or other new apps
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.showMyTrimbleAccountMenuLink$ = combineLatest([
      this.licenseFacade.featureLMP$,
      this.applicationSettingsFacade.companySettings$,
    ]).pipe(
      map(([featureLMP, companySettings]) => !(featureLMP && companySettings.region === 'UK'))
    );

    this.myTrimbleAccountURI$ = this.licenseFacade.featureLMP$.pipe(
      map((featureLMP) => (featureLMP ? environment.lmpURI : environment.ampURI))
    );

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType, isLoaded]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
    this.isHeaderTextVisible$ = of();
    this.headerText$ = of();
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/trimble-estimation-mep-logo.svg';
  }
}
