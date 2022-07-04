import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Customer, License, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';
import { MepLicenseConfig } from '../config/mep-license.config';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';

@Injectable({
  providedIn: 'root',
})
export class LicenseService {
  constructor(@Inject(MepLicenseConfig) private env: MepLicenseConfig, private httpClient: HttpClient,
    private logsFacade: LogsFacade) { }

  getCustomers(): Observable<Customer[]> {
    const customers$: Observable<Customer[]>[] = [];
    this.env.features.forEach(feature => {
      customers$.push(this.getCustomerData(feature).pipe(catchError(error => {
        this.logsFacade.saveLog(`Get customer failed: ${error.message}`, 'error');
        return of([]);
      })))
    });
    return forkJoin(customers$).pipe(
      map((customers) => customers.reduce((a, b) => a.concat(b), [])),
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

  getCustomerData(feature): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(
      this.env.licenseURI + `/account?feature=${feature.coreFeature}&licenseType=${feature.licenseType}`
      )
      .pipe(
        map((customers) => {
          if (customers) {
            customers.map((customer) => (customer.feature = feature.coreFeature));
            return customers;
          }
        }),
        retry(3)
      );
  }
}
