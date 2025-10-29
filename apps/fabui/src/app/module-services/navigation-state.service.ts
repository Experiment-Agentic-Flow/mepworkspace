import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { Observable, of } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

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
    private featureFlagsApi: FeatureFlagsApi,
    mepFeatureService: MepFeatureService
  ) {
    mepFeatureService
      .requestFeatureFlags()
      .pipe(take(1))
      .subscribe((flags) => {
        this.featureFlags = flags;

        this.menuOptions$ = this.navigationFacade.menuType$.pipe(
          filter((menuType) => !!menuType),
          map((_) => this.defaultMenu())
        );

        navigationFacade.setMenuType('Home');
        navigationFacade.setIsSidebarShown(true);
        navigationFacade.setIsSidebarExpanded(true);
      });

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
        this.mikeTest1(),
        this.mikeTest2(),
        this.mikeTest3(),
        this.mikeTest4(),
        this.mikeTest5(),
        // {
        //   id: 'projects',
        //   text: 'Projects',
        //   link: '/projects',
        //   icon: 'icon-project.svg',
        //   items: [],
        //   dataProductId: 'projects',
        // },
      ],
      menuBottom: [],
    };
  }

  private mikeTest1(): Menu {
    const menu = this.getFeatureFlagStatus('C2F_Repair')
      ? {
          id: 'mikeTest1',
          text: 'Simple Component',
          link: '/mike-test1',
          icon: 'icon-project.svg',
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
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'mikeTest2',
    };
  }

  private mikeTest3(): Menu {
    return {
      id: 'mikeTest3',
      text: 'Sample Pie Chart',
      link: '/mike-test3',
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'mikeTest3',
    };
  }

  private mikeTest4(): Menu {
    return {
      id: 'mikeTest4',
      text: 'Sample Data Grid',
      link: '/mike-test4',
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'mikeTest4',
    };
  }

  private mikeTest5(): Menu {
    return {
      id: 'mikeTest5',
      text: 'Sample Dashboard',
      link: '/mike-test5',
      icon: 'icon-project.svg',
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
    // This is the preferred, correct way to get a Feature Flag status, as a Signal.
    // However, loadFeatureFlags$ in feature-flags.effects.ts isn't working for fabui for some reason...
    // requestFeatureFlags() isn't being called even though the loadFeatureFlags$ effect is triggered.
    //
    // const test: Signal<boolean> = this.featureFlagsApi.getFlagStatus(flagName);
    // return test();

    // For now, simply check the list of flags returned by MepFeatureService in the constructor
    return this.featureFlags.includes(flagName);
  }
}
