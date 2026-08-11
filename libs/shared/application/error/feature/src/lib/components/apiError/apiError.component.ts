import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-api-error',
  templateUrl: './apiError.component.html',
  styleUrls: ['./apiError.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ApiErrorComponent {
  canLogout = this.authenticateApi.hasIdToken;

  constructor(private authenticateApi: AuthenticateApi) {}

  logout() {
    this.authenticateApi.logout();
  }
}
