import { Component, OnDestroy, OnInit } from '@angular/core';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Component({
  selector: 'mep-general-page-header',
  templateUrl: './general-page-header.component.html',
  styleUrl: './general-page-header.component.scss',
})
export class GeneralPageHeaderComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  hasExtendedAccess: boolean;
  isAuthenticated: boolean;
  downloadListLength: number;

  constructor(
    private popupControlService: PopupControlService,
    private authenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((downloadList) => {
      this.downloadListLength = downloadList.length;
    });
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.isAuthenticated$, this.licenseFacade.licenseCheckedOut$])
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

  login() {
    this.router.navigate(['login']);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
