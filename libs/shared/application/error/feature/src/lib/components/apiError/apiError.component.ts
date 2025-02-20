import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-apiError',
  templateUrl: './apiError.component.html',
  styleUrls: ['./apiError.component.scss'],
  standalone: false
})
export class ApiErrorComponent {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
