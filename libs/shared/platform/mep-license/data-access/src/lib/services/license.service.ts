import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Customer, License, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';
import { MepLicenseConfig } from '../config/mep-license.config';

@Injectable({
  providedIn: 'root',
})
export class LicenseService {
  constructor(
    @Inject(MepLicenseConfig) private env: MepLicenseConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  getCustomers(): Observable<Customer[]> {
    const customers$: Observable<Customer[]>[] = [];
    this.env.features.forEach((feature) => {
      customers$.push(
        this.getCustomerData(feature).pipe(
          catchError((error) => {
            this.logsFacade.saveLog(`Get customer failed: ${error.message}`, 'error');
            return of([]);
          })
        )
      );
    });
    return forkJoin(customers$).pipe(map((customers) => customers.reduce((a, b) => a.concat(b), [])));
  }

  checkoutLicense(license: License, isLicenseV4Enabled: boolean): Observable<TrimbleLicense> {
    const licenseUrl = (isLicenseV4Enabled && this.env.licenseURIv4 != undefined ? this.env.licenseURIv4 : this.env.licenseURI) + '/license';

    return this.httpClient.post<TrimbleLicense>(licenseUrl, license).pipe(
      map((license) => {
        const newLicense = this.mapLicenseToTrimbleLicense(license);
        return newLicense;
      })
    );
  }

  renewLicense(licenseId: string): Observable<TrimbleLicense> {
    return this.httpClient.put<TrimbleLicense>(this.env.licenseURI + '/license/renew', { licenseId });
  }

  deleteLicense(licenseId: string): Observable<HttpResponse<any>> {
    return this.httpClient.delete(this.env.licenseURI + '/license/' + licenseId, { observe: 'response' });
  }

  getCustomerData(feature): Observable<Customer[]> {
    return this.httpClient
      .get<Customer[]>(
        this.env.licenseURI + `/account?feature=${feature.coreFeature}&licenseType=${feature.licenseType}`
      )
      .pipe(
        map((customers) => {
          if (customers) {
            const newCustomers = customers.map((customer) =>
              this.mapCustomerResponseToCustomerModel(customer, feature)
            );
            return newCustomers;
          }
        }),
        retry(3)
      );
  }

  mapCustomerResponseToCustomerModel(customer, feature): Customer {
    return {
      accountId: customer.id,
      accountName: customer.name,
      ebsAccountNumber: customer.ebsAccountNumber,
      licenseType: customer.licenseType,
      sku: customer.sku,
      feature: feature.coreFeature,
      expiration: null,
      uuid: null,
    };
  }

  mapLicenseToTrimbleLicense(license): TrimbleLicense {
    return {
      id: license.id,
      productSku: license.sku ?? '',
      features: license.features,
      accountId: license.accountId,
      uuid: license.Uuid,
      expires: license.mepLicenseExpiry,
      accountName: license.accountName,
    };
  }
}
