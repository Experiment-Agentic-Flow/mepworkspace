import { InjectionToken } from '@angular/core';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { Observable } from 'rxjs';

export interface StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$?: Observable<string>;
  menuOptions$: Observable<MenuOptions>;

  logout(): void;
  getHeaderIcon(): string;
}

export const NAVIGATION_STATE_SERVICE = new InjectionToken<StateService>('NavigationStateService');
