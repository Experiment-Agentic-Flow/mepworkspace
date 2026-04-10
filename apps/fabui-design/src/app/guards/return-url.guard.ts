import { CanActivateFn } from '@angular/router';

const returnUrlStorageKey = 'fabui-design.returnUrl';
const blockedRoutes = ['/login', '/logout', '/externalRedirect', '/bom-detached'];

export const canCaptureReturnUrl: CanActivateFn = (route, state) => {
  const url = state?.url;
  if (!url) {
    return true;
  }

  if (blockedRoutes.some((blocked) => url.includes(blocked))) {
    return true;
  }

  sessionStorage.setItem(returnUrlStorageKey, url);
  return true;
};
