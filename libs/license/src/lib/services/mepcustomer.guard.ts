import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/persist';
import { filter, take, switchMap, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MepcustomerGuard implements CanActivate {

  constructor(private customerService: CustomerFacade, private router: Router) {  }

  waitforCustomersToLoad() : Observable<boolean> {
    return this.customerService.loaded$.pipe( 
      filter(loaded => loaded),
      take(1)
    )
  }

  validateCustomer() : Observable< boolean> {
    return this.customerService.customerCount$.pipe( 
      withLatestFrom(this.customerService.selectedCustomer$, this.customerService.allCustomer$),
      switchMap( ([count, customer, customers] )=> {
        if (customer) {
          return of(true)
        }
        else if (count === 1) {
          this.customerService.selectCustomer(customers[0].id);
          return of(true)
        }
        else {
          return of (false)
        }
      })
    )
  }

  // used to direct the user to the customer component when multiple customers to choose from
  buildTree() : Observable<UrlTree> {
    const url = 'customers';
    // redirect to the customer component
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  isValid() : Observable< boolean | UrlTree> { 
    return this.validateCustomer().pipe(
      switchMap(valid => {
        if (valid) {
          return of(valid)
        }
        else {
          return this.buildTree()
        }
      }),
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

    return this.customerService.loaded$.pipe(
      switchMap(loaded => {
        if (loaded) {
          return this.isValid();
        }
        else {
          this.customerService.loadAll();
          return this.waitforCustomersToLoad().pipe(
            switchMap( () => this.isValid() )
          )
        }
      })
    )
  }
}
