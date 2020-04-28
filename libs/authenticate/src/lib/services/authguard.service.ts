import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Store, select } from '@ngrx/store';
import { take, map } from 'rxjs/operators';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
@Injectable({
  providedIn: 'root'
})
export class AuthguardService implements CanActivate {

  constructor(private router: Router, private store: Store<{ auth: AuthState }>) { }

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    // devnote..returns an observable that is  then mapoed to a boolean
    // we select a slice of our state..the auth state and then map it to return
    // if we're authenticated or not
    // take 1 ensures we only take one request/element from this slice for guard activation
    // else it will run infinitely and might lead to unexpected behaviors
    // tslint:disable-next-line:no-shadowed-variable
    return this.store.pipe(select(state => state.auth), take(1), map((authState: AuthState)=> {
      if (!authState.authenticated) {
        this.router.navigate(['login']);
      }
      return authState.authenticated;
    }) );
  }
}
