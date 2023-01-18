import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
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

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private licenseFacade: LicenseFacade
  ) {
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType, isLoaded]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
    this.headerText$ = of();
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/mepContentLogo.svg';
  }
}
