import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import * as fromActionReducer from '../+state/user.reducer'
import * as fromActionActions from '../+state/user.actions'
import * as fromApp from '../store/app.reducer';

import { Store } from '@ngrx/store';
@Component({
  selector: 'mep-active-user',
  templateUrl: './active-user.component.html',
  styleUrls: ['./active-user.component.scss']
})
export class ActiveUserComponent implements OnInit {
  popupVisible: boolean;

  // are we auththenicated?
  authState: Observable<fromActionReducer.UserState>;
  constructor( private store: Store<fromApp.AppState>) {
    this.popupVisible = false;
   }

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

  togglePopover() {
    this.popupVisible = !this.popupVisible;
  }

  popupOpen(e) {
    e.component.content().on("dxhoverend", () => {
      this.togglePopover();
    })
  }

}

