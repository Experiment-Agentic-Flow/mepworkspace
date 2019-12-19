import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepAuthApi } from '../publicapi/MepAuthApi';

@Injectable({
  providedIn: 'root'
})

export class MepAuthGuard implements CanActivate {

  constructor(private appApi: MepAuthApi, private router: Router) {}

  buildTree() : Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }


  canActivate(): Observable<boolean |  UrlTree>  {
    return this.appApi.validAuthentication$.pipe(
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
