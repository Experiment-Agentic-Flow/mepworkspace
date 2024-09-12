import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, map, mergeMap, switchMap } from 'rxjs/operators';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { ActivatedRoute, ActivationEnd, NavigationEnd, Params, Router } from '@angular/router';
import { SearchMode } from "@hcworkspace/sxmobile/projects/model";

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
  projectsDropdownHiddenUrls = [
    '/projects',
    '/eula/download',
    '/eula'
  ];
  searchMode: SearchMode;
  searchVisible: boolean = false;
  isEulaPage = false;
  projectId$ = new BehaviorSubject<string>('');
  startProductsLoad$ = new Subject();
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

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private activatedRoute: ActivatedRoute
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
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.projectsDropdownVisible = this.projectsDropdownHiddenUrls.every((url) => this.router.url !== url);
        this.isEulaPage = [this.projectsDropdownHiddenUrls[1], this.projectsDropdownHiddenUrls[2]].some(
          (url) => this.router.url === url
        );
        this.searchVisible = false;
        this.setNavSettingsIcons();
      });
    this.breakpointObserver
      .observe(['(min-width: 768px)'])
      .subscribe((result: BreakpointState) => {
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
    this.handleSearchMode();
  }

  handleSearchMode() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        map(() => {
          let route = this.activatedRoute.firstChild;
          let child = route;

          while (child) {
            if (child.firstChild) {
              child = child.firstChild;
              route = child;
            } else {
              child = null;
            }
          }

          return route;
        }),
        mergeMap((route) => route.data)
      )
      .subscribe((data) => {
        this.searchMode = data['searchMode'];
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
    this.navSettingsIcons$.next(this.projectsDropdownVisible ? [this.searchIcon, this.quickListIcon] : (this.isEulaPage ? [] : [this.searchIcon]));
  }

  getNavSettingsIcons() {
    return this.navSettingsIcons$;
  }
}
