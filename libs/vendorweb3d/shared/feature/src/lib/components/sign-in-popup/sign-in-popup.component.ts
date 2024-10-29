import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PopupControlService } from '../../services/popup/popup-control.service';

import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';

@Component({
  selector: 'mep-sign-in-popup',
  templateUrl: './sign-in-popup.component.html',
  styleUrl: './sign-in-popup.component.scss',
})
export class SignInPopupComponent {
  public window = window;

  constructor(
    private popupControlService: PopupControlService,
    private router: Router,
    private guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private guestTermsService: GuestTermsService
  ) {}

  login() {
    this.router.navigate(['login']);
  }

  handleGuestFlow(): void {
    this.guestTermsFacade.acceptedGuestTerms$.subscribe((acceptedGuestTerms) => {
      if (!acceptedGuestTerms) {
        this.guestTermsService.setTermsPopupType(PopupType.SignIn);
        this.popupControlService.switchPopup(true, PopupType.Guest);
      }
      this.closePopup();
    });
  }

  closePopup() {
    this.popupControlService.switchPopup(false, PopupType.SignIn);
  }
}
