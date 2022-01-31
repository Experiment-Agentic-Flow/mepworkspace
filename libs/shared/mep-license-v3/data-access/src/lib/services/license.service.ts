import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepLicenseConfig } from '../config/mep-license.config';
import { Customer, License, LicenseType, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

@Injectable({
  providedIn: 'root',
})
export class LicenseService {
  constructor(@Inject(MepLicenseConfig) private env: MepLicenseConfig, private httpClient: HttpClient) {}

  getCustomers(coreFeature: string, licenseType: LicenseType): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(
      this.env.licenseURI + `/account?feature=${coreFeature}&licenseType=${licenseType}`
    );
  }

  checkoutLicense(license: License): Observable<TrimbleLicense> {
    return this.httpClient.post<TrimbleLicense>(this.env.licenseURI + '/license', license);
  }

  renewLicense(licenseId: string): Observable<TrimbleLicense> {
    return this.httpClient.put<TrimbleLicense>(this.env.licenseURI + '/license/renew', { licenseId });
  }

  deleteLicense(licenseId: string): Observable<HttpResponse<any>> {
    return this.httpClient.delete(this.env.licenseURI + '/license/' + licenseId, { observe: 'response' });
  }
}
