import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { PopupControlService } from '../../services/popup/popup-control.service';

import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-sign-in-popup',
  templateUrl: './sign-in-popup.component.html',
  styleUrl: './sign-in-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SignInPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  private hasLicense: boolean;
  private isAuthenticated: boolean;
  public window = window;

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly router: Router,
    private readonly guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private readonly guestTermsService: GuestTermsService,
    private readonly licenseFacade: LicenseFacade,
    private readonly authenticateFacade: MepAuthenticateFacade
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.isAuthenticated = isAuthenticated;
        this.hasLicense = hasLicense;
      });
  }

  login() {
    if (!this.isAuthenticated) {
      this.router.navigate(['login']);
    } else if (this.isAuthenticated && !this.hasLicense) {
      this.authenticateFacade.logout();
    }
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
