import { inject } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';

export const mepAuthenticateGuard = () => {
  const mepAuthenticateFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return mepAuthenticateFacade.validAuthentication$.pipe(
    switchMap((valid) => {
      if (valid) {
        mepAuthenticateFacade.authenticatedLogin();
        return of(true);
      } else {
        return buildTree(router);
      }
    })
  );
};

function buildTree(router: Router): Observable<UrlTree> {
  const url = 'login';
  const tree: UrlTree = router.parseUrl(url);
  return of(tree);
}
