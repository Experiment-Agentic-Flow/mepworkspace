import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { Customer, License, TeklaLicenseConfig } from '@hcworkspace/teklalicense';
import { LogsFacade } from '@hcworkspace/logger';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { TeklaLicenseConfigService } from '../config/TeklaLicenseConfigService';

@Injectable({
  providedIn: 'root'
})
export class TeklaLicenseService {
  public productSku: string;

  constructor(@Inject(TeklaLicenseConfigService) private env: TeklaLicenseConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) {
    this.productSku = env.productSKUs[0].sku;
  }

  getCustomer(): Observable<Customer> {
    return this.httpClient
      .get<Customer>(this.env.licenseURI + '/tekla/license/customerprofile')
      .pipe(catchError(error => this.handleError('get Customer', error)));
  }

  addCustomerClaim(): Observable<any> {
    return this.httpClient
      .post<any>(this.env.licenseURI + '/tekla/license/addclaim?sku=' + this.productSku, null)
      .pipe(catchError(error => this.handleError('add customer claim', error)));
  }

  activateLicense(): Observable<License> {
    return this.httpClient
      .get<License>(this.env.licenseURI + '/tekla/license/activations?sku=' + this.productSku)
      .pipe(catchError(error => this.handleError('activate license', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
