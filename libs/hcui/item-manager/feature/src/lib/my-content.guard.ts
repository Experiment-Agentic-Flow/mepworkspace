import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { ItemManagerService } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MyContentGuard  {
  constructor(private itemManagerService: ItemManagerService, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  canActivateChild(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  activateRoute(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const id = next.params?.folderId || next.params?.listId;
    if(!id) { 
      return of(true); 
    }

    return this.itemManagerService.checkUserPermission(id).pipe(
      switchMap(data => {
        return data ? of(true) : this.buildTree(next.data?.myContentGuard?.redirectTo);
      })
    );
  }
}