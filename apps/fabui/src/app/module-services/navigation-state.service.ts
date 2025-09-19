import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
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
      this.mikeTest1(),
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
    private navigationFacade: NavigationFacade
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
    return {
      id: 'mikeTest1',
      text: 'Mike Test 1',
      link: '/mike-test1',
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'mikeTest1',
    };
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
