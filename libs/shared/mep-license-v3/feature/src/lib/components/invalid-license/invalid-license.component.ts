import { Component, Inject, OnInit, ViewEncapsulation } from '@angular/core';
//import { LicenseFacade, , MepLicenseConfigService } from '@hcworkspace/shared/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Component({
  selector: 'mep-invalid-license',
  templateUrl: './invalid-license.component.html',
  styleUrls: ['./invalid-license.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class InvalidLicenseComponent {
 

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
  }
  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
