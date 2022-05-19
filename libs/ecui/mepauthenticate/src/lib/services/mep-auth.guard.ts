import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthApi } from '../publicapi/MepAuthApi';

@Injectable({
  providedIn: 'root',
})
export class MepAuthGuard implements CanActivate {
  constructor(private appApi: MepAuthApi, private router: Router) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.appApi.validAuthentication$.pipe(
      switchMap((valid) => {
        if (valid) {
          this.appApi.authenticatedLogin();
          return of(true);
        } else {
          return this.buildTree();
        }
      })
    );
  }
}
