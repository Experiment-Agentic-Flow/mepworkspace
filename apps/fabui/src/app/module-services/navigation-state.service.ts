import { Injectable, Signal } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, of } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;

  private defaultMenu: MenuOptions = {
    menuTop: [
      {
        id: 'home',
        text: 'Home',
        link: '/',
        icon: 'home.svg',
        items: [],
        dataProductId: 'home',
      },
      this.mikeTest1(), //!MW!
      this.mikeTest2(),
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

  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private navigationFacade: NavigationFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = of(''); // Replace with proper company name source when available

    this.menuOptions$ = this.navigationFacade.menuType$.pipe(
      filter((menuType) => !!menuType),
      map((_) => this.defaultMenu)
    );

    this.headerText$ = of('');

    navigationFacade.setMenuType('Home');
    navigationFacade.setIsSidebarShown(true);
    navigationFacade.setIsSidebarExpanded(true);
  }

  private mikeTest1(): Menu {
    const test1: Signal<Boolean> = this.featureFlagsApi.getFlagStatus('C2F_Repair');
    const trueTest = test1(); //!MW!
    console.log('FF True test =', trueTest); //!MW!
    const test2: Signal<Boolean> = this.featureFlagsApi.getFlagStatus('Invalid_Flag');
    const falseTest = test2(); //!MW!
    console.log('FF False test =', falseTest); //!MW!
    const menu = trueTest
      ? {
          id: 'mikeTest1',
          text: 'Mike Test 1',
          link: '/mike-test1',
          icon: 'icon-project.svg',
          items: [],
          dataProductId: 'mikeTest1',
        }
      : ({ id: 'mikeTest1', text: 'Hidden by Feature Flag', items: [] } as Menu);
    return menu;
  }

  private mikeTest2(): Menu {
    return {
      id: 'mikeTest2',
      text: 'Mike Test 2',
      link: '/mike-test2',
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'mikeTest2',
    };
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/application-logo.svg';
  }
}
