import { Component, HostListener } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent  {

  popupVisible  = false;
  mcaaPopupVisible = false;
  selectedCustomer$ = this.customerService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;
  featureToggleData$ = this.licenseService.featureFlagData$;

  mcaaAC = 0;  // Note: For AC testing only - remove once MCAA token is loaded & authenticated
  mcaaToken$: BehaviorSubject<string>;
  mcaaLinkDate$: BehaviorSubject<string>;
  mcaaExpired$: BehaviorSubject<boolean>;

  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade,
    private licenseService: LicenseFacade
  ) {
    this.mcaaToken$ = new BehaviorSubject(undefined);
    this.mcaaLinkDate$ = new BehaviorSubject(undefined);
    this.mcaaExpired$ = new BehaviorSubject(false);
    //this.getMCAAToken();  // Note: For AC testing only - remove once MCAA token is loaded & authenticated
  }

  getMCAAToken() {

    this.mcaaPopupVisible = true;

    // Note: For AC testing only - remove once MCAA token is loaded & authenticated
    this.mcaaAC++;
    switch (this.mcaaAC) {
      case 1: {
          this.mcaaToken$.next(undefined);
          this.mcaaLinkDate$.next(undefined);
          this.mcaaExpired$.next(false);
          break;
      }

      case 2: {
        this.mcaaToken$.next('sample-token');
        this.mcaaLinkDate$.next('01/01/19');
        this.mcaaExpired$.next(false);
        break;
      }

      case 3: {
        this.mcaaToken$.next('sample-token');
        this.mcaaLinkDate$.next('01/01/19');
        this.mcaaExpired$.next(true);
        this.mcaaAC = 0;
        break;
      }
    }
  }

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

