import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CustomerFacade, Customer } from '@hcworkspace/persist';
import { switchMap, filter, take, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MepCustomerClaimGuard implements CanActivate {

  constructor(private customerService: CustomerFacade, private router: Router) { }

  selectCurrentCustomer(target: Customer) {
    this.customerService.selectCustomer(target.id);
  }

  waitForCustomerClaimAdded(): Observable<boolean> {
    return this.customerService.customerClaimAdded$.pipe(
      filter(added => added),
      take(1)
    )
  }

  buildTree(): Observable<UrlTree> {
    const url = 'customers';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }


  waitForCustomerClaimJwt(): Observable<boolean | UrlTree> {
    return this.customerService.selectedCustomer$.pipe(withLatestFrom(this.customerService.customerClaimAdded$),
      switchMap(([selected, added]) => {
        if (selected && !added) {
          this.selectCurrentCustomer(selected);
          return this.waitForCustomerClaimAdded();
        }
        else if (selected && added) {
          return of(true)
        }
        else {
          return this.buildTree();
        }
      })
    );

  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForCustomerClaimJwt();
  }

}
