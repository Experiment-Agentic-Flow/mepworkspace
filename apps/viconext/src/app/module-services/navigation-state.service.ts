import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu,MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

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
  featureDevBreadcrumbs$: Observable<boolean>;
  menuTopItems: Menu[] = [];
  menuBottomItems: Menu[] = [];
  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$;
    const menuOptions: MenuOptions = {
      menuTop :  this.menuTopItems,
      menuBottom: this.menuBottomItems,
    };
    this.menuOptions$ = of(menuOptions);
    this.headerText$ = of("Viconext");
    this.featureDevBreadcrumbs$ = of();
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/favicons/liveCountFavicon.svg';
  }
}
