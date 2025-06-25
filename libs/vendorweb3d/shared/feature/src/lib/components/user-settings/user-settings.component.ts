import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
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
  userName: string;
  userEmail$: Observable<string>;
  hasExtendedAccess: boolean;

  get userNameInitials(): string {
    if (this.userName) {
      return this.userName
        .split(' ')
        .map((name) => name[0])
        .join('')
        .slice(0, 2);
    }
  }

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();

    this.userEmail$ = this.mepAuthenticateFacade.userEmail$;
    this.mepAuthenticateFacade.userName$.pipe(take(1)).subscribe((name) => {
      this.userName = name;
    });
  }

  toggle() {
    this.isVisible = !this.isVisible;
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
