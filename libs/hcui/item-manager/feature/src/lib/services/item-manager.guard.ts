import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap, filter, take } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { LicenseFacade } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})

export class ItemManagerGuard implements CanActivate {

  constructor(private licenseFacade: LicenseFacade, private router: Router) {}

  buildTree() : Observable<UrlTree> {
    const url = 'estimates';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
  
  canActivate(): Observable<boolean | UrlTree>  {
    return this.licenseFacade.featureItemManager$.pipe(
      switchMap( (hasFeature) => {
        return hasFeature ? of(true) : this.buildTree();
      })
    )
  }
}