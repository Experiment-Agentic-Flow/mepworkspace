import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface StateService {
  isAuthenticated$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMcaa$: Observable<boolean>;
  mcaaDetails$?: Observable<any>; // it's of type McaaAuthDetails but that model is in a hcui library atm
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$?: Observable<string>;
  isTrimbleAdmin$: Observable<boolean>;
  isSettingsEnabled$?: Observable<boolean>;

  logout(): void;

  getHeaderIcon(): string;
}

export const NAVIGATION_STATE_SERVICE = new InjectionToken<StateService>('NavigationStateService');
