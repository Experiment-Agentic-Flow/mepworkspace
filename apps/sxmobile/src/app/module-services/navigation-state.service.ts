import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { BreakpointObserver, BreakpointState } from "@angular/cdk/layout";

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
  private fullLogo: boolean;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private breakpointObserver: BreakpointObserver
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountName));

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType, isLoaded]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
    this.headerText$ = of('');
    this.breakpointObserver
      .observe(['(min-width: 768px)'])
      .subscribe((result: BreakpointState) => {
      this.fullLogo = result.matches;
    });
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return `../assets/images/sxmobile-logo${this.fullLogo ? '-full' : ''}.svg`;
  }

  getNavSettingsIcons() {
    const path = '../assets/images/';
    return [
      {
        path: path + 'search.svg',
        name: 'search',
      },
      {
        path: path + 'shopping-cart_outline.svg',
        name: 'cart',
      },
    ];
  }

  iconClick(iconName: string) {
    if (iconName === this.getNavSettingsIcons()[0].name) {
      // todo: implement search
    } else if (iconName === this.getNavSettingsIcons()[1].name) {
      // todo: implement cart
    }
  }
}
