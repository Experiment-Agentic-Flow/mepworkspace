import { Component, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, take } from 'rxjs';
import { PopupControlService } from '../../services/popup/popup-control.service';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
  standalone: false,
})
export class UserSettingsComponent implements OnInit {
  isVisible = false;
  userName: string;
  userEmail$: Observable<string>;

  get userNameInitials(): string {
    if (this.userName) {
      return this.userName
        .split(' ')
        .map((name) => name[0])
        .join('');
    }
  }

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit(): void {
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
}
