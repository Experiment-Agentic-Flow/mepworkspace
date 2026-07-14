import { CanActivateFn } from '@angular/router';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';

export const canActivateApiErrorForAuthCallback: CanActivateFn = () => {
  const hasAuthCallback401 = sessionStorage.getItem(AUTH_CALLBACK_ERROR_FLAG) === 'true';

  if (!hasAuthCallback401) {
    return true;
  }

  sessionStorage.removeItem(AUTH_CALLBACK_ERROR_FLAG);
  // Use a full browser navigation instead of router.parseUrl('/login') to avoid Angular's
  // route-reuse strategy reusing the LoginComponent instance (which would result in a blank
  // screen because its constructor — containing the TpaaS redirect — would not re-run).
  window.location.href = '/login';
  return false;
};
