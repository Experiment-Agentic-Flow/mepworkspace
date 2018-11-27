import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import 'rxjs/add/operator/map';
import { AuthState } from '../+ngstate/reducers/auth.reducer';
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
    return this.store.select('auth').take(1).map((authState: AuthState) => {

      if (!authState.authenticated) {
        this.router.navigate(['login']);
      }
      return authState.authenticated;
    });
  }

  // isTrimbleAdmin() {
  //   this.store.select('auth').subscribe(data => {
  //     if (data !== undefined) {
  //       const found = data.token.roles.find(x => x === 'lancer-config');
  //       return (found === 'lancer-config');
  //     }
  //     return false;
  //   })
  // }
}
