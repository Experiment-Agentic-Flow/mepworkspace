import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { StateService } from '@hcworkspace/shared/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMcaa$: Observable<boolean>;
  mcaaDetails$: Observable<any>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;

  //using v2 licensing + application settings for hcui, should provided v3 for cxui or other new apps
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private mcaaFacade: McaaFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.showMcaa$ = combineLatest([
      this.licenseFacade.featureMCAALabor$,
      this.applicationSettingsFacade.companySettings$,
    ]).pipe(
      map(([featureMCAALabor, companySettings]) => {
        return featureMCAALabor && companySettings.industry === DiscriminatorIndustry.Mechanical;
      })
    );
    this.mcaaDetails$ = this.mcaaFacade.mcaaAuthDetails$;

    this.showMyTrimbleAccountMenuLink$ = combineLatest([
      this.licenseFacade.featureLMP$,
      this.applicationSettingsFacade.companySettings$,
    ]).pipe(
      map(([featureLMP, companySettings]) => {
        return !(featureLMP && companySettings.region === 'UK');
      })
    );

    this.myTrimbleAccountURI$ = this.licenseFacade.featureLMP$.pipe(
      map((featureLMP) => (featureLMP ? environment.lmpURI : environment.ampURI))
    );

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType, isLoaded]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/blueMidBkg_logoOnly.svg';
  }
}
