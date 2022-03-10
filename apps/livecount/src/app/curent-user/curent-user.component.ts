import { Component, HostListener, OnInit } from '@angular/core';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Component({
  selector: 'mep-curent-user',
  templateUrl: './curent-user.component.html',
  styleUrls: ['./curent-user.component.scss']
})
export class CurentUserComponent implements OnInit {
  currentUserPopupVisible: boolean = false;
  clickedInside: boolean = false;

  isAuthenticated$ = this.mepAuthenticateFacade.isAuthenticated$;
  userName$ = this.mepAuthenticateFacade.userName$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  canLogout$ = this.mepAuthenticateFacade.canLogout$;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private customerService: CustomerFacade) {}

  ngOnInit(): void {
  }

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click')
  clickout() {
    if (!this.clickedInside) {
      this.closeAllPopups();
    }
    this.clickedInside = false;
  }

  openPopover() {
    this.currentUserPopupVisible = true;
  }

  closeAllPopups() {
    this.currentUserPopupVisible = false;
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
