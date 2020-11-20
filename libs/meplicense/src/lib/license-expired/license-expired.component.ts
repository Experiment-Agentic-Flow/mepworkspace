import { Component, Inject, OnInit } from '@angular/core';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { MepLicenseConfigService } from '../config/MepLicenseConfigService';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
@Component({
  selector: 'mep-license-expired',
  templateUrl: './license-expired.component.html',
  styleUrls: ['./license-expired.component.scss']
})
export class LicenseExpiredComponent implements OnInit {
  //headerIcon: string;
  trialExpired$ = this.appApi.trialExpired$;
  truEst = 'SOF-TRUEST-TRIAL';
  trimmet = 'SOF-TRIMMET-BR-TRIAL';

  messageLocKey: string;
  subscribeButtonLocKey: string;

  trialProductSku: string;
  eComLink: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private appApi: MepLicenseApi) {
    this.trialProductSku = this.env.trialproductSKUs[0].sku;
    this.eComLink = this.env.trimbleEcom;
  }

  ngOnInit() {
    //this.headerIcon = this.getHeaderIcon(this.trialProductSku);
    this.updateLocText();
  }
  updateLocText() {
    this.messageLocKey = 'trialExpiredTruEstMessage';
    this.subscribeButtonLocKey = 'subscribeTruEstMessage';
    if (this.trialProductSku === this.trimmet) {
      this.messageLocKey = 'trialExpiredMetricsMessage';
      this.subscribeButtonLocKey = 'subscribeMetricsMessage';
    }
  }

  //TODO: if we required to display logo of the product this will required
  // getHeaderIcon(sku: string): string {
  //   let logo = './assets/images/trimbleLogoOnly.svg';
  //   if (sku === this.truEst) {
  //     logo = '../assets/images/blueMidBkg_logoOnly.svg';
  //   }
  //   if (sku === this.trimmet) {
  //     logo = './assets/images/trimmetLogoOnly.svg';
  //   }
  //   return logo;
  // }

  onSubscribeSubmit(e) {
    e.stopPropagation();
    e.preventDefault();
    window.open(this.eComLink, '_blank');
  }
}
