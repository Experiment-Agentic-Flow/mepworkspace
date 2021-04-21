import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { CUSTOMERS_PATH } from '../../app-routing.module';

@Injectable({
  providedIn: 'root'
})
export class CustomerGuard implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router) { }

  canActivate(): Observable<boolean | UrlTree> {
    return this.customerFacade.customerSelected$.pipe(
      switchMap(isSelectedCustomer => {
        if (!isSelectedCustomer) {
          return this.buildTree(CUSTOMERS_PATH);
        }

        return of(true);
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  };
}
