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
          link: '/',
          icon: 'home.svg',
          items: [],
          dataProductId: 'home',
        },
        {
          id: 'projects',
          text: 'Projects',
          link: '/projects',
          icon: 'icon-project.svg',
          items: [],
          dataProductId: 'projects',
        },
        this.viewer3D(),
        this.mikeTest1(),
        this.mikeTest2(),
        this.mikeTest3(),
        this.mikeTest4(),
        this.mikeTest5(),
      ],
      menuBottom: [],
    };
  }

  private viewer3D(): Menu {
    const menu = this.getFeatureFlagStatus('Corsa_ProjectDetails_3DViewer')
      ? {
          id: 'viewer3d',
          text: '3D Viewer',
          link: '/3d-viewer',
          icon: 'view_in_ar.svg',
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
          link: '/mike-test1',
          icon: 'component.svg',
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
      link: '/mike-test2',
      icon: 'gears.svg',
      items: [],
      dataProductId: 'mikeTest2',
    };
  }

  private mikeTest3(): Menu {
    return {
      id: 'mikeTest3',
      text: 'Sample Pie Chart',
      link: '/mike-test3',
      icon: 'bar_graph.svg',
      items: [],
      dataProductId: 'mikeTest3',
    };
  }

  private mikeTest4(): Menu {
    return {
      id: 'mikeTest4',
      text: 'Sample Data Grid',
      link: '/mike-test4',
      icon: 'table.svg',
      items: [],
      dataProductId: 'mikeTest4',
    };
  }

  private mikeTest5(): Menu {
    return {
      id: 'mikeTest5',
      text: 'Sample Dashboard',
      link: '/mike-test5',
      icon: 'dashboard.svg',
      items: [],
      dataProductId: 'mikeTest5',
    };
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/application-logo.svg';
  }

  getFeatureFlagStatus(flagName: string): boolean {
    const test: Signal<boolean> = this.featureFlagsApi.getFlagStatus(flagName);
    return test();
  }
}
