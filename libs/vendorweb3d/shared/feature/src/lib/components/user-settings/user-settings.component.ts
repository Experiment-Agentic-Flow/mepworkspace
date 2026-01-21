import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  AuthorizationClaims,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { UserAccessLevelFacade  } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
  standalone: false,
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  private userAccessLevelFacade = inject(UserAccessLevelFacade);
  isVisible = false;
  userDetails: AuthorizationClaims;
  hasExtendedAccess: boolean;
  userEmail: string = '';
  emailTooltip: boolean = false;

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
    private popupControlService: PopupControlService,
    private tokenParserService: TokenParserService
  ) {}

  ngOnInit(): void {

    this.userAccessLevelFacade.hasExtendedAccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(value => {
        this.hasExtendedAccess = value;
      });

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
    this.isVisible = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
