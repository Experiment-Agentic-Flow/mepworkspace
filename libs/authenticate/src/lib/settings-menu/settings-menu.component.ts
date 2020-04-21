import { Component, HostListener } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { AuthConfig } from '../config/auth.config';

@Component({
  selector: 'mep-settings-menu',
  templateUrl: './settings-menu.component.html',
  styleUrls: ['./settings-menu.component.scss']
})
export class SettingsMenuComponent  {
  popupVisible  = false;
  selectedCustomer$ = this.customerService.selectedCustomer$
  isAuthenticated$ = this.authFacade.isAuthenticated$;
  userName$ = this.authFacade.userName$;
  clickedInside = false;
  showMcaaAuthenticationPopup = true;
  featureToggleData$ = this.licenseFacade.featureFlagData$;

  mcaaToken$: BehaviorSubject<string>;
  mcaaLinkDate$: BehaviorSubject<Date>;
  mcaaExpired$: BehaviorSubject<boolean>;
  mcaaAuthDetailsSub: Subscription;
  isTrimbleAdmin$ = this.authFacade.isTrimbleAdmin$
  ampURI = this.authConfig.ampURI;
  contractManagementAppURI = this.authConfig.contractManagementAppURI;

  constructor(private authFacade: AuthFacade,
    private customerService: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private router: Router,
    private authConfig: AuthConfig
  ) {
    this.mcaaToken$ = new BehaviorSubject(undefined);
    this.mcaaLinkDate$ = new BehaviorSubject(undefined);
    this.mcaaExpired$ = new BehaviorSubject(false);
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
    ).subscribe(mcaaDetails => {
      this.mcaaToken$.next(mcaaDetails.mcaaToken);
      this.mcaaLinkDate$.next(mcaaDetails.mcaaLinkDate);
      this.mcaaExpired$.next(mcaaDetails.mcaaTokenExpired);
    });
  }

  ngOnDestroy(): void {
    this.mcaaAuthDetailsSub.unsubscribe();
  }

  addMcaaToken() {
    const relativePath = 'mcaaauthentication';
    if (window.location.href.includes(relativePath)) {
      this.router.navigateByUrl('/mcaareload', {skipLocationChange: true}).then(()=>
      this.router.navigate([relativePath]));
    }
    else {
      this.router.navigate(['/' + relativePath]);
    }
    this.popupVisible = false;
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

  clickItemManagerLink(e: Event) {
    this.closePopover();
    
    // Avoid the clickInside/clickOut HostListeners
    e.stopImmediatePropagation();
    
    // Timeout allows the dropdown to actually close (render on screen)
    setTimeout(() => {
      if ( this.router.url.toLowerCase().includes("itemmanager") ) {
        // If user within "/itemmanager", refresh page https://jira.trimble.tools/browse/HON-3417
        window.location.reload();
      }
      else {
        this.router.navigateByUrl("/itemmanager");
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
}
