import { CanDeactivateFn, RouterStateSnapshot } from '@angular/router';

export const canDeactivateDetachedBomStay: CanDeactivateFn<unknown> = (
  _component,
  _currentRoute,
  _currentState,
  nextState?: RouterStateSnapshot
) => {
  // Keep detached popup on detached-bom if shared auth attempts to push /login.
  if (Boolean(window.opener) && nextState?.url?.includes('/login')) {
    return false;
  }

  return true;
};
