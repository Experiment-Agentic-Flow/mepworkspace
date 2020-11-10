import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable()
export class EstimatesGuard implements CanActivate {
  constructor(private estimatesFacade: EstimatesFacade, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.estimatesFacade.selectedEstimates$.pipe(
      switchMap(data => {
        return data === undefined ? this.buildTree(next.data?.estimatesGuard?.redirectTo) : of(true);
      })
    );
  }
}
