import { ParamMap, Router, UrlTree } from '@angular/router';

export const RETURN_URL_PARAM = 'returnUrl';

export const getReturnUrlParam = (params: ParamMap): string | null => params.get(RETURN_URL_PARAM);

export const buildReturnUrlLink = (
  router: Router,
  returnUrl: string | null | undefined,
  fallback: string[] = ['/projects']
): UrlTree | string[] => (returnUrl ? router.parseUrl(returnUrl) : fallback);
