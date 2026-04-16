import { Injectable } from '@angular/core';
import { TitleBarService } from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from '../menu/menu-config-factory';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private titleBarService: TitleBarService,
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountName));
    this.headerText$ = this.titleBarService.titleBarItem$.pipe(
      map((item) => item?.name ?? '')
    );

    this.menuOptions$ = combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$]).pipe(
      filter(([menuType, isLoaded]) => menuType && isLoaded),
      switchMap(([menuType]) => this.menuConfigFactory.getMenuOptions(menuType))
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/estimation-construct.svg';
  }
}
