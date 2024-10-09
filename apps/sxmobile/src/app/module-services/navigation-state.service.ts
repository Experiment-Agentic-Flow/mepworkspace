import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { ActivationEnd, Params, Router } from '@angular/router';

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
  tabletView: boolean;
  projectsDropdownVisible = false;
  projectsDropdownHiddenUrls = ['/projects', '/eula/download', '/eula', '/invalid-license'];
  searchIconVisible: boolean = false;
  projectId$ = new BehaviorSubject<string>('');
  navSettingsIcons$ = new BehaviorSubject<{ path: string; name: string }[]>([]);
  clickedIcon$ = new BehaviorSubject<string>('');
  imgPath = '../assets/images/';

  get searchIcon() {
    return {
      path: this.imgPath + 'search.svg',
      name: 'search',
    };
  }

  get quickListIcon() {
    return {
      path: this.imgPath + 'quick-list-black.svg',
      name: 'quick-list',
    };
  }

  get isRequisitionsRoute(): boolean {
    return this.router.url === '/requisitions';
  }

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private breakpointObserver: BreakpointObserver,
    private router: Router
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
    this.breakpointObserver.observe(['(min-width: 768px)']).subscribe((result: BreakpointState) => {
      this.tabletView = result.matches;
    });
    this.router.events
      .pipe(
        filter((event) => event instanceof ActivationEnd && Object.keys(event.snapshot.params).length > 0),
        map((event: ActivationEnd) => event.snapshot.params)
      )
      .subscribe((params: Params) => {
        this.projectId$.next(params.projectId);
      });
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return `../assets/images/sxmobile-logo${this.tabletView ? '-full' : ''}.svg`;
  }

  iconClick(iconName: string) {
    this.clickedIcon$.next(iconName);
  }

  setNavSettingsIcons() {
    this.navSettingsIcons$.next(
      this.projectsDropdownVisible
        ? this.searchIconVisible
          ? [this.searchIcon, this.quickListIcon]
          : this.isRequisitionsRoute
            ? []
            : [this.quickListIcon]
        : []
    );
  }

  getNavSettingsIcons() {
    return this.navSettingsIcons$;
  }
}
