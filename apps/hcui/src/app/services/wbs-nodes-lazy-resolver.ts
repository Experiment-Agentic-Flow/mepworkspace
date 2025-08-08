import { inject, Injector, runInInjectionContext } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot, RedirectCommand } from '@angular/router';
import { from, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

type WbsFeatureModule = {
  WbsNodesResolver: ResolveFn<boolean>;
};

export const WbsNodesLazyResolver: ResolveFn<boolean> = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const injector = inject(Injector);

  return from(import('@hcworkspace/hcui/wbs/feature') as Promise<WbsFeatureModule>).pipe(
    switchMap((featureModule) => {
      const resolverFn = featureModule.WbsNodesResolver;

      const result = runInInjectionContext(injector, () => resolverFn(route, state));

      if (result instanceof Observable) {
        return result;
      }

      if (result instanceof Promise) {
        return from(result);
      }

      return of(result);
    })
  );
};
