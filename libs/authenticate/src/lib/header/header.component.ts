import { SessionToken } from './../+state/user.reducer';
import { CredentialService } from './../services/credential.service';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import * as fromActionReducer from '../+state/user.reducer'
import * as fromActionActions from '../+state/user.actions'
import * as fromApp from '../store/app.reducer';
 
import { Store } from '@ngrx/store';
@Component({
  selector: 'mep-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  // are we auththenicated?
  authState: Observable<fromActionReducer.UserState>;
  constructor(private credentialService: CredentialService,
  private store: Store<fromApp.AppState>) { }

  ngOnInit() {
    this.authState = this.store.select('auth');
    // this.store.select('auth').subscribe(data=> {
    //   const isAuthentic = data.authenticated;
    //   const myToken = data.token;
    // })
  }

  logout() {
    // set isAuthenticated = false
    this.store.dispatch(new fromActionActions.Logout());
    }

}

