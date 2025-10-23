import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateAssemblyBuilder: CanActivateFn = (route) => {
  const router = inject(Router);
  const assembliesFacade = inject(AssembliesFacade);

  return assembliesFacade.selectedList$.pipe(
    switchMap((selectedList) => {
      if (selectedList) {
        return of(true);
      }

      const redirectTo = route.data?.assemblyBuilderGuard?.redirectTo;
      return buildTree(redirectTo);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
