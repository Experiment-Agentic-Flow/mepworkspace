import { Component } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-api-error',
  templateUrl: './apiError.component.html',
  styleUrls: ['./apiError.component.scss'],
  standalone: false,
})
export class ApiErrorComponent {
  // This property must be initialized as an array to avoid the NgFor error:
  // "Cannot find a differ supporting object 'apiError' of type 'string'"
  apiError: any[] = [];
  
  canLogout = this.authenticateApi.hasIdToken;

  constructor(private authenticateApi: AuthenticateApi) {
  }

  logout() {
    this.authenticateApi.logout();
  }
}
