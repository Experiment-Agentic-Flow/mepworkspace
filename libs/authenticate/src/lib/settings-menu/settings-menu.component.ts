import { Component, HostListener, OnDestroy } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { BehaviorSubject, Subscription } from 'rxjs';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent implements OnDestroy {
  popupVisible = false;
  mcaaPopupVisible = false;
  selectedCustomer$ = this.customerService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;
  featureToggleData$ = this.licenseService.featureFlagData$;

  mcaaToken$: BehaviorSubject<string>;
  mcaaLinkDate$: BehaviorSubject<string>;
  mcaaExpired$: BehaviorSubject<boolean>;
  mcaaAuthDetailsSub: Subscription;

  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade,
    private licenseService: LicenseFacade
  ) {
    this.mcaaToken$ = new BehaviorSubject(undefined);
    this.mcaaLinkDate$ = new BehaviorSubject(undefined);
    this.mcaaExpired$ = new BehaviorSubject(false);
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
      ).subscribe(mcaaDetails => {
        if (mcaaDetails) {  //!!! - mcaaDetails is null after authenticating MCAA token
          this.mcaaToken$.next(mcaaDetails.mcaaToken);
          this.mcaaLinkDate$.next(<any>mcaaDetails.mcaaLinkDate);
          this.mcaaExpired$.next(mcaaDetails.mcaaTokenExpired);
          }
        });
  }

  ngOnDestroy(): void {
    this.mcaaAuthDetailsSub.unsubscribe();
  }

  onCompletedSuccesfully() {
    this.mcaaPopupVisible = false;
  }

  onFailedAuthorisation() {
    // this.mcaaToken$.next(undefined);
    // this.mcaaLinkDate$.next(undefined);
    // this.mcaaExpired$.next(false);
    this.mcaaPopupVisible = false;
  }

  getMCAAToken() {
    this.mcaaPopupVisible = true;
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

