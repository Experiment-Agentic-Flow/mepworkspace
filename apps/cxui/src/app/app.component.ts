import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'ConstructionXchange';
  //coreFeature = 'FEA-MEP-CORE';
  //licenseType = LicenseType.EmsNamed

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
  }

  logout(){
    this.mepAuthenticateFacade.logout();
  }
}
