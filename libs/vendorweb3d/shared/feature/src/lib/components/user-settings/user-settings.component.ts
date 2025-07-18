import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthorizationClaims, MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, Subject, take, combineLatest, takeUntil } from 'rxjs';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
  standalone: false,
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  isVisible = false;
  userDetails: AuthorizationClaims;
  hasExtendedAccess: boolean;
  maxEmailCharacterLength: number = 30;
  userEmail: string = '';
  isToolTipDisabled: boolean = true;

  get userNameInitials(): string {
    if (this.userDetails) {
      return this.userDetails.given_name[0] + this.userDetails.family_name[0];
    }
    return '';
  }

  get userName(): string {
    if (this.userDetails) {
      return this.userDetails.given_name + ' ' + this.userDetails.family_name;
    }
    return '';
  }

  get displayEmail(): string {
    if(this.userEmail.length > this.maxEmailCharacterLength) {
      this.isToolTipDisabled = false;
      return this.userEmail.substring(0, this.maxEmailCharacterLength) + '...';
    }
    else {
      return this.userEmail;
    }
  }

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private popupControlService: PopupControlService,
    private tokenParserService: TokenParserService
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();

    // this.mepAuthenticateFacade.userEmail$.pipe(takeUntil(this.unsubscribe$)).subscribe((email) => {
    //   this.userEmail = email;
    // })
    this.userEmail = "exactlythirty1characterss@t.com";

    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
        this.userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
    });
  }

  toggle() {
    this.isVisible = !this.isVisible;
  }

  onHidden() {
    this.isVisible = false;
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  openRequestStatusPopup() {
    this.popupControlService.switchPopup(true, PopupType.RequestStatus);
  }

  private checkUserAccess(): void {
    combineLatest([this.mepAuthenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
