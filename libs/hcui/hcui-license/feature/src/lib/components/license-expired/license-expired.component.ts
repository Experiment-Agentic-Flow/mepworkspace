import { Component, Inject } from '@angular/core';
import { HcuiLicenseConfig, HcuiLicenseConfigService, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';

@Component({
  selector: 'mep-license-expired',
  templateUrl: './license-expired.component.html',
  styleUrls: ['./license-expired.component.scss'],
})
export class LicenseExpiredComponent {
  trialExpired$ = this.licenseFacade.trialExpired$;

  eComLink: string;

  constructor(@Inject(HcuiLicenseConfigService) private env: HcuiLicenseConfig, private licenseFacade: LicenseFacade) {
    this.eComLink = this.env.trimbleEcom;
  }
  onSubscribeSubmit(e) {
    e.stopPropagation();
    e.preventDefault();
    window.open(this.eComLink, '_self');
  }
}
