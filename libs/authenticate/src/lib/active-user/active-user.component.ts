import { Component } from '@angular/core';
import { confirm } from 'devextreme/ui/dialog';
import { AuthFacade, LineItemsFacade } from '@hcworkspace/persist';
@Component({
  selector: 'mep-active-user',
  templateUrl: './active-user.component.html',
  styleUrls: ['./active-user.component.scss']
})
export class ActiveUserComponent {
  popupVisible: boolean;
  // selectedCustomer$ = this.authFacade.selectedCustomer$
  selectedCustomer$ = this.lineItemService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;

  constructor(private authFacade: AuthFacade,
    private lineItemService: LineItemsFacade
    ) {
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

