import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
export class DesktopAccessTokenGuard  {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private router: Router) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.mepAuthenticateFacade.sessionToken$.pipe(
      switchMap((sessionToken: SessionToken) => {
        if (sessionToken) {
          return of(true);
        } else {
          return this.buildTree();
        }
      })
    );
  }
}
