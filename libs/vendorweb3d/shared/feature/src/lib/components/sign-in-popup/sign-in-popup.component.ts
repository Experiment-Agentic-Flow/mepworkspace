import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-sign-in-popup',
  templateUrl: './sign-in-popup.component.html',
  styleUrl: './sign-in-popup.component.scss',
})
export class SignInPopupComponent implements OnInit {
  showPopup$: Observable<boolean>;
  public window = window;

  constructor(
    private popupControlService: PopupControlService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initPopup();
  }

  private initPopup() {
    this.showPopup$ = this.popupControlService.showSignInPopup;
  }

  login() {
    this.router.navigate(['login']);
  }

  closePopup() {
    this.popupControlService.switchPopup(false, PopupType.SignIn);
  }
}
