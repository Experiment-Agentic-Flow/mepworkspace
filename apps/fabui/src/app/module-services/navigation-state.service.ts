import { Injectable, Signal } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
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
    private featureFlagsApi: FeatureFlagsApiService
  ) {
    // Combine menuType$ with feature flags data to make menu reactive
    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$.pipe(filter((menuType) => !!menuType)),
      this.featureFlagsApi.featureFlagData$,
    ]).pipe(
      // Only rebuild menu when feature flags actually change (deep comparison)
      distinctUntilChanged((prev, curr) => {
        return JSON.stringify(prev[1]) === JSON.stringify(curr[1]);
      }),
      map(([menuType, featureFlags]) => {
        return this.defaultMenu();
      })
    );

    navigationFacade.setMenuType('Home');
    navigationFacade.setIsSidebarShown(true);
    navigationFacade.setIsSidebarExpanded(true);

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
          link: '/sandbox/projects',
          icon: 'home.svg',
          items: [],
          dataProductId: 'home',
        },
        {
          id: 'projects',
          text: 'Projects',
          link: '/sandbox/projectsNew',
          icon: 'icon-project.svg',
          items: [],
          dataProductId: 'projects',
        },
      ],
      menuBottom: [
        {
          id: 'sandbox',
          text: 'Sandbox',
          link: '/sandbox',
          icon: 'labs.svg',
          items: [
            {
              id: 'projects',
              text: 'Projects Demo',
              link: '/sandbox/projects',
              icon: 'icon-project.svg',
              items: [],
              dataProductId: 'projectsDemo',
            },
            this.viewer3D(),
            this.mikeTest1(),
            this.mikeTest2(),
            this.mikeTest3(),
            this.mikeTest4(),
            this.mikeTest5(),
          ],
          dataProductId: 'sandbox',
        },
      ],
    };
  }

  private viewer3D(): Menu {
    const menu = this.getFeatureFlagStatus('Corsa_ProjectDetails_3DViewer')
      ? {
          id: 'viewer3d',
          text: '3D Viewer',
          link: '/sandbox/3d-viewer',
          icon: 'cube', // Note: Only svg files are currently supported, so this won't work
          items: [],
          dataProductId: 'viewer3d',
        }
      : ({ id: 'viewer3d', text: '', items: [] } as Menu);
    return menu;
  }

  private mikeTest1(): Menu {
    const menu = this.getFeatureFlagStatus('C2F_Repair')
      ? {
          id: 'mikeTest1',
          text: 'Simple Component',
          link: '/sandbox/mike-test1',
          icon: 'component', // Note: Only svg files are currently supported, so this won't work
          items: [],
          dataProductId: 'mikeTest1',
        }
      : ({ id: 'mikeTest1', text: 'C2F_Repair Feature rqd', items: [] } as Menu);
    return menu;
  }

  private mikeTest2(): Menu {
    return {
      id: 'mikeTest2',
      text: 'NgRx Service',
      link: '/sandbox/mike-test2',
      icon: 'gears', // Note: Only svg files are currently supported, so this won't work
      items: [],
      dataProductId: 'mikeTest2',
    };
  }

  private mikeTest3(): Menu {
    return {
      id: 'mikeTest3',
      text: 'Sample Pie Chart',
      link: '/sandbox/mike-test3',
      icon: 'bar_graph', // Note: Only svg files are currently supported, so this won't work
      items: [],
      dataProductId: 'mikeTest3',
    };
  }

  private mikeTest4(): Menu {
    return {
      id: 'mikeTest4',
      text: 'Sample Data Grid',
      link: '/sandbox/mike-test4',
      icon: 'table', // Note: Only svg files are currently supported, so this won't work
      items: [],
      dataProductId: 'mikeTest4',
    };
  }

  private mikeTest5(): Menu {
    return {
      id: 'mikeTest5',
      text: 'Sample Dashboard',
      link: '/sandbox/mike-test5',
      icon: 'dashboard', // Note: Only svg files are currently supported, so this won't work
      items: [],
      dataProductId: 'mikeTest5',
    };
  }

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
