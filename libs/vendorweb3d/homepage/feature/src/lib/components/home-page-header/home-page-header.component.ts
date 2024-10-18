import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { take } from 'rxjs';

@Component({
  selector: 'mep-home-page-header',
  templateUrl: './home-page-header.component.html',
  styleUrl: './home-page-header.component.scss',
})
export class HomePageHeaderComponent implements OnInit {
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

  login(): void {
    this.router.navigate(['login']);
  }
}
