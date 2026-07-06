import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { SessionToken } from '../../data-access/src/lib/models/session-token.model';

/**
 * `AuthenticateApi` defines mep authenticate state that is part of the libraries public interface
 */
export abstract class AuthenticateApi {
  abstract userId$: Observable<string>;
  abstract userId: Signal<string>;
  abstract accessToken$: Observable<string>;
  abstract accessToken: Signal<string>;
  abstract userName$: Observable<string>;
  abstract userName: Signal<string>;
  abstract userEmail: Signal<string>;
  abstract hasIdToken$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract hasIdToken: Signal<boolean>;
  abstract sessionToken$: Observable<SessionToken | null>;
  abstract sessionToken: Signal<SessionToken | null>;
  abstract isAuthenticated$: Observable<boolean>;
  abstract tokenRefreshSuccess$: Observable<void>;
  abstract deleteSession(): void;
  abstract logout(logoutUrl?: string): void;
}
