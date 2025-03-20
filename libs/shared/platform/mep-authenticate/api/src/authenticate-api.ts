import { Signal } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * `AuthenticateApi` defines mep authenticate state that is part of the libraries public interface
 */
export abstract class AuthenticateApi {
  abstract userId$: Observable<string>;
  abstract userId: Signal<string>;
  abstract accessToken$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract hasIdToken$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract hasIdToken: Signal<boolean>;
  
  abstract deleteSession(): void;
  abstract logout(): void;
}
