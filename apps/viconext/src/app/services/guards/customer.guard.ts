import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';

@Injectable({
  providedIn: 'root',
})
export class CustomerGuard implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router) {}

  canActivate(): Observable<boolean | UrlTree> {
    return this.customerFacade.customerSelected$.pipe(
      switchMap((isSelectedCustomer) => {
        if (!isSelectedCustomer) {
          return this.buildTree(ROUTE_PATHS.CUSTOMERS);
        }

        return of(true);
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
