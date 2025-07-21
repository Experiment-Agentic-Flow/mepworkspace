import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import {
  AuthorizationClaims,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject, combineLatest, takeUntil } from 'rxjs';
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
  userEmail: string = '';
  emailToolTip: boolean;
  @ViewChild('userEmailRef', { static: false }) userEmailElement: ElementRef;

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

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private popupControlService: PopupControlService,
    private tokenParserService: TokenParserService,
    private ChangeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();

    this.mepAuthenticateFacade.userEmail$.pipe(takeUntil(this.unsubscribe$)).subscribe((email) => {
      this.userEmail = email;
    });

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

  doesEmailHaveEllipsis(): boolean {
    const element = this.userEmailElement?.nativeElement;
    return element.scrollWidth > element.clientWidth;
  }

  onPopupShown() {
    setTimeout(() => {
      if (this.doesEmailHaveEllipsis()) {
        this.emailToolTip = true;
      } else {
        this.emailToolTip = false;
      }

      this.ChangeDetectorRef.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
