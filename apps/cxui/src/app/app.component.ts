import { Component } from '@angular/core';
import { LicenseType } from '@hcworkspace/shared/mep-license-v3/data-access';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'ConstructionXchange';
  coreFeature = 'FEA-MEP-CORE';
  licenseType = LicenseType.EmsNamed

  constructor() {
  }

}
