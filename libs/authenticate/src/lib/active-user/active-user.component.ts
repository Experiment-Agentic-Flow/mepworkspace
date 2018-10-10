import { CustomerFacade } from '@hcworkspace/license';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { confirm } from 'devextreme/ui/dialog';
import { Store } from '@ngrx/store';
import { AuthState } from '../+ngstate/reducers/auth.reducer';
import { Logout } from '../+ngstate/actions/actions';
@Component({
  selector: 'mep-active-user',
  templateUrl: './active-user.component.html',
  styleUrls: ['./active-user.component.scss']
})
export class ActiveUserComponent implements OnInit {
  popupVisible: boolean;
  selectedCustomer$ = this.customerFacade.selectedCustomer$
  // are we auththenicated?
  authState: Observable<AuthState>;
  //loggedInUser: string;
  constructor(private store: Store<{auth: AuthState}>, private customerFacade: CustomerFacade) {
    this.popupVisible = false;
    this.selectedCustomer$.subscribe();
  }

  ngOnInit() {
    this.authState = this.store.select('auth');
    // this.store.select('auth').subscribe(data => {
    //   if(data){ 
    //   this.loggedInUser = data.token.name;
    //   }
    // });
  }

  logout() {
    const result = confirm('Are you sure you want to log out? ', 'Log Out');
    result.then((dialogResult: any) => {

      if (dialogResult) {
        // set isAuthenticated = false
        this.store.dispatch(new Logout());
      }
    });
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

