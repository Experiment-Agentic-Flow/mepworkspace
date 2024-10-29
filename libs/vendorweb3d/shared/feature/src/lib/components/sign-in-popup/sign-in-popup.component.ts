import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-sign-in-popup',
  templateUrl: './sign-in-popup.component.html',
  styleUrl: './sign-in-popup.component.scss',
})
export class SignInPopupComponent {
  public window = window;

  constructor(
    private popupControlService: PopupControlService,
    private router: Router
  ) {}

  login() {
    this.router.navigate(['login']);
  }

  closePopup() {
    this.popupControlService.switchPopup(false, PopupType.SignIn);
  }
}
