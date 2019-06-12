import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { take, switchMap, map } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Injectable({
  providedIn: 'root'
})

export class MepAuthGuard implements CanActivate {

  constructor(private authFacade: AuthFacade, private router: Router) {}

  buildTree() : Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
  
  canActivate(): Observable<boolean |  UrlTree>  {

    return this.authFacade.validAuthentication$.pipe(
      take(1),
      watch('authentication check', 60),
      switchMap( (valid) => {
        if (valid) {
          return of(true);
        }
        else {
          return this.buildTree();
        }
      })
    )
  }
}
