import { Component, Inject, OnInit } from '@angular/core';
import { LicenseFacade, MepLicenseConfig, MepLicenseConfigService } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-license-expired',
  templateUrl: './license-expired.component.html',
  styleUrls: ['./license-expired.component.scss'],
})
export class LicenseExpiredComponent implements OnInit {
  trialExpired$ = this.licenseFacade.trialExpired$;
  truEst = 'SOF-TRUEST-TRIAL';
  trimmet = 'SOF-TRIMMET-BR-TRIAL';

  messageLocKey: string;
  subscribeButtonLocKey: string;

  trialProductSku: string;
  eComLink: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private licenseFacade: LicenseFacade) {
    this.trialProductSku = this.env.trialproductSKUs[0].sku;
    this.eComLink = this.env.trimbleEcom;
  }

  ngOnInit() {
    this.updateLocText();
  }
  updateLocText() {
    this.messageLocKey = 'trialExpiredTruEstMessage';
    this.subscribeButtonLocKey = 'subscribeTruEstMessage';
    if (this.trialProductSku === this.trimmet) {
      this.messageLocKey = 'trialExpiredEstimationMessage';
      this.subscribeButtonLocKey = 'subscribeEstimationMessage';
    }
  }

  onSubscribeSubmit(e) {
    e.stopPropagation();
    e.preventDefault();
    window.open(this.eComLink, '_self');
  }
}
