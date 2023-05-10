import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateGuard implements CanActivate {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private router: Router) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.mepAuthenticateFacade.validAuthentication$.pipe(
      switchMap((valid) => {
        console.log(valid)
        if (valid) {
          this.mepAuthenticateFacade.authenticatedLogin();
          return of(true);
        } else {
          return this.buildTree();
        }
      })
    );
  }
}
