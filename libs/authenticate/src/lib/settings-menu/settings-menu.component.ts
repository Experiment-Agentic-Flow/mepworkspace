import { Component, HostListener } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent  {

  popupVisible  = false;
  mcaaPopupVisible = true;
  selectedCustomer$ = this.customerService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;
  featuretoggleData$ = this.licenseService.featureFlagData$;
  showMcaaAuthenticationPopup = true;

  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade,
    private licenseService: LicenseFacade
  ) {  }

  logout() {
    const confirmLogOut = custom({
      title: "Sign Out",
      message: "Are you sure you want sign out?",
      buttons: [{
        text: "Cancel",
        onClick: (e) => {
          return false;
        }
      }, {
        text: "Sign Out",
        elementAttr: { class: 'modal-blue-button' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    confirmLogOut.then((dialogResult) => {
      if (dialogResult) {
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
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener("document:click", ["$event"])
  clickout(event) {
    if (!this.clickedInside) {
      this.closePopover();
    }
    this.clickedInside = false;
  }

  onMcaaAuthenticationSaveCancelled() {
    this.mcaaPopupVisible = false;
  }
}

