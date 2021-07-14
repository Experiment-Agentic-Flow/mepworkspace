import { Component, Inject, OnInit } from '@angular/core';
import { LicenseFacade, MepLicenseConfig, MepLicenseConfigService } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-license-expired',
  templateUrl: './license-expired.component.html',
  styleUrls: ['./license-expired.component.scss'],
})
export class LicenseExpiredComponent {
  trialExpired$ = this.licenseFacade.trialExpired$;

  eComLink: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private licenseFacade: LicenseFacade) {
    this.eComLink = this.env.trimbleEcom;
  }
  onSubscribeSubmit(e) {
    e.stopPropagation();
    e.preventDefault();
    window.open(this.eComLink, '_self');
  }
}
