import { Component, ViewEncapsulation } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-invalid-license',
  templateUrl: './invalid-license.component.html',
  styleUrls: ['./invalid-license.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class InvalidLicenseComponent {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    this.mepAuthenticateFacade.deleteSession();
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
