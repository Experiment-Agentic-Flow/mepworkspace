import { Component, OnInit, OnDestroy } from '@angular/core';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'tekla-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})

export class LicenseErrorsComponent implements OnInit, OnDestroy {
  getCustomerError: string;
  unsubscribe = new Subject<void>();

  constructor(private appApi: TeklaLicenseApi, private translation: TranslocoService) { }

  ngOnInit() {
    this.appApi.customerError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        switch (true) {
          case error.indexOf(HttpStatusCode.BadGateway) > -1:
            this.getCustomerError = this.translation.translate('licenseError.badGateway')
            break;
          case error.indexOf(HttpStatusCode.GatewayTimeout) > -1:
            this.getCustomerError = this.translation.translate('licenseError.gatewayTimeout')
            break;
          case error.indexOf(HttpStatusCode.InternalServerError) > -1:
            this.getCustomerError = this.translation.translate('licenseError.internalServerError')
            break;
          case error.indexOf(HttpStatusCode.NotAcceptable) > -1:
            this.getCustomerError = this.translation.translate('licenseError.notAcceptable')
            break;
          case error.indexOf(HttpStatusCode.ServiceUnavailable) > -1:
            this.getCustomerError = this.translation.translate('licenseError.serviceUnavailable')
            break;
          case error.indexOf(HttpStatusCode.Unauthorized) > -1:
            this.getCustomerError = this.translation.translate('licenseError.Unauthorized')
            break;
          default:
            this.getCustomerError = this.translation.translate('licenseError.default')
            break;
        }
      }
    })
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}

export enum HttpStatusCode {
  Unauthorized = "401",
  NotAcceptable = "406",
  InternalServerError = "500",
  BadGateway = "502",
  ServiceUnavailable = "503",
  GatewayTimeout = "504"
};
