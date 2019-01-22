import { takeWhile, filter, switchMapTo, tap, take } from 'rxjs/operators';
import { CustomerFacade } from '@hcworkspace/license';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, from } from 'rxjs';
import { confirm } from 'devextreme/ui/dialog';
import { Store } from '@ngrx/store';
import { AuthState, Logout, AuthFacade } from '@hcworkspace/persist';
@Component({
  selector: 'mep-active-user',
  templateUrl: './active-user.component.html',
  styleUrls: ['./active-user.component.scss']
})
export class ActiveUserComponent implements OnInit, OnDestroy {
  popupVisible: boolean;
  selectedCustomer$ = this.customerFacade.selectedCustomer$
  authState: Observable<AuthState>;
  alive = true;
  constructor(private store: Store<{auth: AuthState}>, private customerFacade: CustomerFacade, private authFacade: AuthFacade) {
    this.popupVisible = false;
  }

  ngOnInit() {
    this.authState = this.store.select('auth');
  }

  async logout() {
    confirm('Are you sure you want to log out? ', 'Log Out').then((result) => {
      if(result) {
        this.authFacade.logout();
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

  ngOnDestroy() {
    this.alive = false;
  }

}

