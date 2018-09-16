import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { CredentialService } from './credential.service';
import * as fromApp from '../store/app.reducer';
import * as fromUserReducers from '../+state/user.reducer';
import { Store } from '@ngrx/store';
import 'rxjs/add/operator/map';
@Injectable({
  providedIn: 'root'
})
export class AuthguardService implements CanActivate {

  
  constructor(private router: Router, private credentialStatus: CredentialService,
    private store: Store<fromApp.AppState>) { }
  
   canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
     // devnote..returns an observable that is  then mapoed to a boolean
     // we select a slice of our state..the auth state and then map it to return
     // if we're authenticated or not
     // take 1 ensures we only take one request/element from this slice for guard activation
     // else it will run infinitely and might lead to unexpected behaviors
      return this.store.select('auth').take(1).map((authState: fromUserReducers.UserState) => {
        if (!authState.authenticated) {
          this.router.navigate(['login']);
          //const _tpass ='https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri={"http://localhost:4200/byeworld"}&client_id={"X1Mmy6_NtqZf7bOCjIsaud15Ugga"}'
          //window.location.href=_tpass;
          //this.router.navigate([_tpass]);
        }
        return authState.authenticated;
      });
    }
  }
