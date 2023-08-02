import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ShopGuard implements CanActivate {
  constructor(private hvacStandardsFacade: HvacStandardsFacade, private router: Router) { }
  canActivate(): Observable<boolean | UrlTree> {
    return this.hvacStandardsFacade.selectedShopId$.pipe(
      switchMap((shopId) =>
        !!shopId ? of(true) : this.buildTree('')
      ));
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
