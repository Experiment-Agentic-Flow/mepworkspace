import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { Customer, License, LicenseConfig } from '@hcworkspace/ecui/meplicense';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { LicenseConfigService } from '../config/LicenseConfigService';
import { LicensePayload } from '../models/license-model';

@Injectable({
  providedIn: 'root'
})
export class LicenseService {
  public coreFeature: string;
  public licenseType: string;

  constructor(@Inject(LicenseConfigService) private env: LicenseConfig, private httpClient: HttpClient) {
    this.coreFeature = env.coreFeature;
    this.licenseType = env.licenseType;
  }

  getCustomer(): Observable<any> {
    return this.httpClient
      .get<Customer>(this.env.licenseURI + '/account?feature=' + this.coreFeature + '&licenseType=' + this.licenseType)
      .pipe(catchError(error => this.handleError('get Customer', error)));
  }
  activateLicense(id: string, licenseType: string): Observable<License> {
    let licensePayload = this.licensePayload(id, licenseType);
    return this.httpClient
      .post<any>(this.env.licenseURI + '/License', licensePayload)
      .pipe(catchError(error => this.handleError('activate license', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    //this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  private licensePayload(id: any, licenseType: any) {
    let licensePayload: LicensePayload = {
      accountId: id,
      coreFeature: this.coreFeature,
      deviceId: '0',
      licenseType: licenseType
    };
    return licensePayload;
  }
}
