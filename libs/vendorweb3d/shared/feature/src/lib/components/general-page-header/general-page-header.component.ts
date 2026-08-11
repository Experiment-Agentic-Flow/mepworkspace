import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { UserAccessLevelFacade, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-general-page-header',
  templateUrl: './general-page-header.component.html',
  styleUrl: './general-page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GeneralPageHeaderComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  hasBasicAccess: boolean;
  hasExtendedAccess: boolean;
  isAuthenticated: boolean;
  downloadListLength: number;

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private readonly router: Router,
    private readonly userAccessLevelFacade: UserAccessLevelFacade
  ) {}

  ngOnInit(): void {
    this.userAccessLevelFacade.authenticationState$.pipe(takeUntil(this.unsubscribe$)).subscribe((state) => {
      this.hasBasicAccess = state.hasBasicAccess;
      this.hasExtendedAccess = state.hasExtendedAccess;
      this.isAuthenticated = state.isAuthenticated;
    });

    this.downloadFilesFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((downloadList) => {
      this.downloadListLength = downloadList.items.length;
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
