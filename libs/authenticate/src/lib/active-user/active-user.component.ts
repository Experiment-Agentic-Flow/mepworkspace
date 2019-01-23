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
export class ActiveUserComponent {
  popupVisible: boolean;
  selectedCustomer$ = this.customerFacade.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;

  constructor(private customerFacade: CustomerFacade, private authFacade: AuthFacade) {
    this.popupVisible = false;
  }

  logout() {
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
}

