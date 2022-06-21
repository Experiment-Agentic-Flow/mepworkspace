import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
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
    private navigationFacade: NavigationFacade,
    private estimateFacade: EstimatesFacade
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = this.mepAuthenticationFacade.hasIdToken$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.name));

    this.showMyTrimbleAccountMenuLink$ = of(Boolean(environment.lmpURI));
    this.myTrimbleAccountURI$ = of(environment.lmpURI);

    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$,
      this.navigationFacade.isMenuTypeLoaded$,
      this.isAuthenticated$,
    ]).pipe(
      filter(([menuType, isLoaded, isAuthenticated]) => menuType && isLoaded && isAuthenticated),
      switchMap(([menuType]) => {
        return this.menuConfigFactory.getMenuOptions(menuType);
      })
    );

    this.headerText$ = combineLatest([this.navigationFacade.title$, this.estimateFacade.selectedSubJob$]).pipe(
      map(([title, selectedSubJob]) => {
        const subJob = selectedSubJob?.name;
        return subJob
          ? this.stringTruncate(title).concat(' - ', this.stringTruncate(subJob))
          : this.stringTruncate(title);
      })
    );

    this.isHeaderTextVisible$ = this.navigationFacade.activeMenu$.pipe(
      map((activeMenu) => {
        if (activeMenu) {
          return ['menuDrawings', 'menuGraphicalTakeoff'].includes(activeMenu[0]);
        }
      })
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/LiveCountLogo.svg';
  }

  stringTruncate(string) {
    return string?.length > 60 ? string.substr(0, 60) + '...' : string;
  }
}
