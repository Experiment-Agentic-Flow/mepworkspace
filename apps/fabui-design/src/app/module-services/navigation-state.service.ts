import { Injectable, Signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureFlagKey, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { combineLatest, Observable, of } from 'rxjs';
import { distinctUntilChanged, filter, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  featureFlags: string[] = [];
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private navigationFacade: NavigationFacade,
    private featureFlagsApi: FeatureFlagsApiService,
    private featureVisibility: FeatureVisibilityService
  ) {
    // Combine menuType$ with feature-flag data and feature visibility state
    // so side-nav updates immediately when local preview/override toggles change.
    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$.pipe(filter((menuType) => !!menuType)),
      this.featureFlagsApi.featureFlagData$,
      toObservable(this.featureVisibility.flags),
    ]).pipe(
      // Only rebuild when feature flags or visibility flags actually change.
      distinctUntilChanged((prev, curr) => {
        return (
          JSON.stringify(prev[1]) === JSON.stringify(curr[1]) && JSON.stringify(prev[2]) === JSON.stringify(curr[2])
        );
      }),
      map(() => {
        return this.filterMenuByVisibility(this.defaultMenu());
      })
    );

    navigationFacade.setMenuType('Home');
    navigationFacade.setIsSidebarShown(true);
    navigationFacade.setIsSidebarExpanded(false);

    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = of(''); // Replace with proper company name source when available
    this.headerText$ = of('');
  }

  private defaultMenu(): MenuOptions {
    return {
      menuTop: [
        {
          id: 'home',
          text: 'Home',
          link: '/home',
          icon: 'home',
          items: [],
          dataProductId: 'home',
        },
        {
          id: 'projects',
          text: 'Projects',
          link: '/projects',
          icon: 'folder_project',
          items: [],
          dataProductId: 'projects',
        },
        {
          id: 'workPackages',
          text: 'Work Packages',
          link: '/work-packages',
          icon: 'package',
          items: [],
          dataProductId: 'workPackages',
        },
        {
          id: 'workshopOverview',
          text: 'Shop Overview',
          link: '/workshop-overview',
          icon: 'factory',
          items: [],
          dataProductId: 'workshopOverview',
        },
      ],
      menuBottom: [
        {
          id: 'developerTools',
          text: 'Developer Tools',
          link: undefined, // No direct link when it has sub-items - only expandable
          icon: 'labs.svg',
          items: [this.settingsMenu(), this.uiComponentsDemo()],
          dataProductId: 'developerTools',
        },
      ],
    };
  }

  private readonly menuFlagById: Partial<Record<string, FeatureFlagKey>> = {
    home: 'homePage',
    projects: 'projectsPage',
    settings: 'settingsPage',
    uiComponentsDemo: 'uiComponentsDemo',
    workPackages: 'workPackagesPage',
    workshopOverview: 'workshopOverview',
  };

  private filterMenuByVisibility(menu: MenuOptions): MenuOptions {
    return {
      menuTop: menu.menuTop.filter((item) => this.shouldShowMenuItem(item)),
      menuBottom: menu.menuBottom
        .map((item) => ({
          ...item,
          items: item.items?.filter((subItem) => this.shouldShowMenuItem(subItem)) ?? [],
        }))
        .filter((item) => this.shouldShowMenuItem(item) && (!item.items || item.items.length > 0)),
    };
  }

  private shouldShowMenuItem(item: Menu): boolean {
    const flagKey = this.menuFlagById[item.id];
    if (!flagKey) return true;
    return this.featureVisibility.isVisible(flagKey)();
  }

  private settingsMenu(): Menu {
    return {
      id: 'settings',
      text: 'Settings',
      link: '/settings',
      icon: 'settings',
      items: [],
      dataProductId: 'settings',
    };
  }

  private uiComponentsDemo(): Menu {
    return {
      id: 'uiComponentsDemo',
      text: 'UI Components',
      link: '/dev/ui-components',
      icon: 'widgets',
      items: [],
      dataProductId: 'uiComponentsDemo',
    };
  }

  // private mikeTest1(): Menu {
  //   return {
  //     id: 'mikeTest1',
  //     text: 'Simple Component',
  //     link: '/sandbox/mike-test1',
  //     icon: 'widgets',
  //     items: [],
  //     dataProductId: 'mikeTest1',
  //   };
  // }

  // private mikeTest2(): Menu {
  //   return {
  //     id: 'mikeTest2',
  //     text: 'NgRx Service',
  //     link: '/sandbox/mike-test2',
  //     icon: 'gears',
  //     items: [],
  //     dataProductId: 'mikeTest2',
  //   };
  // }

  // private mikeTest3(): Menu {
  //   return {
  //     id: 'mikeTest3',
  //     text: 'Sample Pie Chart',
  //     link: '/sandbox/mike-test3',
  //     icon: 'bar_graph',
  //     items: [],
  //     dataProductId: 'mikeTest3',
  //   };
  // }

  // private mikeTest4(): Menu {
  //   return {
  //     id: 'mikeTest4',
  //     text: 'Sample Data Grid',
  //     link: '/sandbox/mike-test4',
  //     icon: 'table',
  //     items: [],
  //     dataProductId: 'mikeTest4',
  //   };
  // }

  // private mikeTest5(): Menu {
  //   return {
  //     id: 'mikeTest5',
  //     text: 'Sample Dashboard',
  //     link: '/sandbox/mike-test5',
  //     icon: 'dashboard',
  //     items: [],
  //     dataProductId: 'mikeTest5',
  //   };
  // }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/corsa-icon.svg';
  }

  getFeatureFlagStatus(flagName: string): boolean {
    const test: Signal<boolean> = this.featureFlagsApi.getFlagStatus(flagName);
    return test();
  }
}
