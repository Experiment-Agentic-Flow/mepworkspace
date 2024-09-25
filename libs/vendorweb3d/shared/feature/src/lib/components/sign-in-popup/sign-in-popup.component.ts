import { Component, OnInit } from '@angular/core';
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

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
  }

  private initPopup() {
    this.showPopup$ = this.popupControlService.showSignInPopup;
  }

  closePopup() {
    this.popupControlService.switchPopup(false, PopupType.SignIn);
  }
}
