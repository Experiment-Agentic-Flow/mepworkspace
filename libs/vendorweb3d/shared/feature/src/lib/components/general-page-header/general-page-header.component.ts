import { Component, OnInit } from '@angular/core';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { take } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-general-page-header',
  templateUrl: './general-page-header.component.html',
  styleUrl: './general-page-header.component.scss',
})
export class GeneralPageHeaderComponent implements OnInit {
  isAuth: boolean;
  constructor(
    private popupControlService: PopupControlService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.isAuthenticated$.pipe(take(1)).subscribe((isAuth) => {
      this.isAuth = isAuth;
    });
  }

  openDownloadsPopup(): void {
    this.popupControlService.switchPopup(true, PopupType.Downloads);
  }

  openSingInPopup(): void {
    this.popupControlService.switchPopup(true, PopupType.SignIn);
  }

  login() {
    this.router.navigate(['login']);
  }
}
