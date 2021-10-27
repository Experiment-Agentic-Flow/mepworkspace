import { MenuConfigFactory } from './../menu/menu-config-factory';
import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';

import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/navigation/feature';

import { environment } from '../../environments/environment';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMcaa$: Observable<boolean>;
  mcaaDetails$: Observable<any>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$: Observable<string>;
  isTrimbleAdmin$: Observable<boolean>;
  isSettingsEnabled$: Observable<boolean>;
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

    this.isTrimbleAdmin$ = this.mepAuthenticationFacade.isTrimbleAdmin$;
    this.isSettingsEnabled$ = this.licenseFacade.featureTruEstLcSettings$.pipe(
      map((settings) => settings || environment.features.settings)
    );

    this.menuOptions$ = this.navigationFacade.menuType$.pipe(
      switchMap((menuType) => this.menuConfigFactory.getMenuOptions(menuType))
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/blueMidBkg_logoOnly.svg';
  }
}
