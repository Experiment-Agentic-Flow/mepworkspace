import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Component({
  selector: 'mep-invalid-license',
  templateUrl: './invalid-license.component.html',
  styleUrls: ['./invalid-license.component.scss'],
})
export class InvalidLicenseComponent {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
