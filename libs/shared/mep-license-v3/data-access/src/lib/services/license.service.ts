
import { LicenseType } from '../+state/license/license-type.enum';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepLicenseConfig } from '../config/mep-license.config';
import { Customer } from '../+state/customer/customer.model';
import { License } from '../+state/license/license.model';
import { TrimbleLicense } from '../+state/license/trimble-license.model';

@Injectable({
  providedIn: 'root'
})
export class LicenseService {

  constructor(@Inject(MepLicenseConfig) private env: MepLicenseConfig, private httpClient: HttpClient) { }

  getCustomers(coreFeature: string, licenseType: LicenseType): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURI + `/account?feature=${coreFeature}&licenseType=${licenseType}`);
  }

  checkoutLicense(license: License): Observable<TrimbleLicense> {
    return this.httpClient.post<TrimbleLicense>(this.env.licenseURI + '/license', license);
  }
}
