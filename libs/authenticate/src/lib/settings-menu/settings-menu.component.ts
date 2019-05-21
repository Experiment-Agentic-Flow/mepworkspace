import { Component, ElementRef, HostListener } from '@angular/core';
import { confirm } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent {
  popupVisible: boolean;
  selectedCustomer$ = this.customerService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;

  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade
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

  openPopover() {
    this.popupVisible = true;
  }

  closePopover() {
    this.popupVisible = false;
  }

  @HostListener("click")
    clickInside(){
      this.clickedInside = true;
    }

  @HostListener("document:click", ["$event"])
    clickout(event){
      if(!this.clickedInside){
        this.closePopover();
      }
      this.clickedInside = false;
    }
}

