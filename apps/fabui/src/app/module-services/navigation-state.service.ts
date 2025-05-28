import { Injectable } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { filter, map, switchMap } from 'rxjs/operators';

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
    private navigationFacade: NavigationFacade
  ) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = of(''); // Replace with proper company name source when available
      // Get menu options based on menu type
    this.menuOptions$ = this.navigationFacade.menuType$.pipe(
      filter(menuType => !!menuType),
      map(menuType => {
        // Default simple menu options for FABUI
        const defaultMenu: MenuOptions = {
          menuTop: [
            { 
              id: 'home',
              text: 'Home', 
              link: '/',
              icon: 'home',
              items: [],
              dataProductId: 'home'
            },
            { 
              id: 'projects',
              text: 'Projects', 
              link: '/projects',
              icon: 'projects',
              items: [],
              dataProductId: 'projects'
            }
          ],
          menuBottom: [
            { 
              id: 'settings',
              text: 'Settings', 
              link: '/settings',
              icon: 'settings',
              items: [],
              dataProductId: 'settings'
            },
            {
              id: 'logout',
              text: 'Logout',
              link: '#logout', // This will be handled by (click) in the menu component
              icon: 'logout',
              items: [],
              dataProductId: 'logout'
            }
          ]
        };
        return defaultMenu;
      })
    );
    
    this.headerText$ = of('');
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }
  getHeaderIcon() {
    return '../assets/images/application-logo.svg';
  }
}
