import { Observable } from 'rxjs';

/**
 * `AuthenticateApi` defines mep authenticate state that is part of the libraries public interface
 */
export abstract class AuthenticateApi {
  abstract userId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract hasIdToken$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;

  abstract deleteSession(): void;
}
