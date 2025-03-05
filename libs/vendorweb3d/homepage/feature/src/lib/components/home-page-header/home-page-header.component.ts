import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EnvironmentsService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-home-page-header',
  templateUrl: './home-page-header.component.html',
  styleUrl: './home-page-header.component.scss',
  standalone: false
})
export class HomePageHeaderComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  hasExtendedAccess: boolean;
  isAuthenticated: boolean;
  isNotProduction: boolean;
  isQA: boolean;
  downloadListLength: number;

  constructor(
    private popupControlService: PopupControlService,
    private authenticateFacade: MepAuthenticateFacade,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private router: Router,
    private licenseFacade: LicenseFacade,
    private environmentsService: EnvironmentsService
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
    this.isNotProduction = this.environmentsService.isNotProduction();
    this.isQA = this.environmentsService.isQA();
    this.downloadFilesFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((downloadList) => {
      this.downloadListLength = downloadList.items.length;
    });
  }
  
  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
        this.isAuthenticated = isAuthenticated;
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
