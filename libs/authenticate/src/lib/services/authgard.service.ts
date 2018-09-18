import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import * as fromApp from '../store/app.reducer';
import * as fromUserReducers from '../+state/user.reducer';
import { Store } from '@ngrx/store';
import 'rxjs/add/operator/map';
@Injectable({
  providedIn: 'root'
})
export class AuthguardService implements CanActivate {

  
  constructor(private router: Router, private store: Store<fromApp.AppState>) { }
  
   canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
     // devnote..returns an observable that is  then mapoed to a boolean
     // we select a slice of our state..the auth state and then map it to return
     // if we're authenticated or not
     // take 1 ensures we only take one request/element from this slice for guard activation
     // else it will run infinitely and might lead to unexpected behaviors
      return this.store.select('auth').take(1).map((authState: fromUserReducers.UserState) => {

        if (!authState.authenticated) {
          this.router.navigate(['login']);
        }
        return authState.authenticated;
      });
    }
  }
