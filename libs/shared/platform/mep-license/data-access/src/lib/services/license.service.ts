import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  Customer,
  Feature,
  License,
  LicenseV4Using,
  TrimbleLicense,
} from '@hcworkspace/shared/platform/mep-license/model';
import { LICENSE_BASE_URI } from '@hcworkspace/shared/platform/mep-license/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';
import { MepLicenseConfig } from '../config/mep-license.config';

@Injectable({
  providedIn: 'root',
})
export class LicenseService {
  constructor(
    @Inject(MepLicenseConfig) private env: MepLicenseConfig,
    @Inject(LICENSE_BASE_URI) private licenseBaseURI,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {}

  getCustomers(isLicenseV4Enabled: boolean): Observable<Customer[]> {
    const customers$: Observable<Customer[]>[] = [];
    this.env.features.forEach((feature) => {
      customers$.push(
        this.getCustomerData(feature, isLicenseV4Enabled).pipe(
          catchError(() => {
            if (this.env.hideFailureToast !== true) {
              this.mepToastService.error('Something went wrong. Please try again later.');
            }
            return of([]);
          })
        )
      );
    });
    return forkJoin(customers$).pipe(map((customers) => customers.reduce((a, b) => a.concat(b), [])));
  }

  checkoutLicense(license: License, isLicenseV4Enabled: boolean): Observable<TrimbleLicense> {
    const licenseUrl = `${this.getVersionedLicenseBaseURI(isLicenseV4Enabled)}/license`;

    return this.httpClient.post<TrimbleLicense>(licenseUrl, license).pipe(
      map((licenseResponse) => {
        let newLicense = this.mapLicenseToTrimbleLicense(licenseResponse);
        if (license?.licenseType && newLicense) {
          newLicense.licenseType = license.licenseType;
        }
        return newLicense;
      })
    );
  }

  getLicenseById(licenseId: string, isLicenseV4Enabled: boolean): Observable<TrimbleLicense> {
    const licenseUrl = `${this.getVersionedLicenseBaseURI(isLicenseV4Enabled)}/license`;
    return this.httpClient
      .get(`${licenseUrl}/${licenseId}`)
      .pipe(map((license) => this.mapLicenseToTrimbleLicense(license)));
  }

  renewLicense(licenseId: string, isLicenseV4Enabled: boolean): Observable<TrimbleLicense> {
    const licenseUrl = this.getVersionedLicenseBaseURI(isLicenseV4Enabled);
    return this.httpClient.put<TrimbleLicense>(licenseUrl + '/license/renew', { licenseId });
  }

  deleteLicense(licenseId: string, isLicenseV4Enabled: boolean): Observable<HttpResponse<any>> {
    const licenseUrl = this.getVersionedLicenseBaseURI(isLicenseV4Enabled);
    return this.httpClient.delete(licenseUrl + '/license/' + licenseId, { observe: 'response' });
  }

  getCustomerData(feature: Feature, isLicenseV4Enabled: boolean): Observable<Customer[]> {
    const licenseUrl = this.getVersionedLicenseBaseURI(isLicenseV4Enabled);
    return this.httpClient
      .get<Customer[]>(licenseUrl + `/account?feature=${feature.coreFeature}&licenseType=${feature.licenseType}`)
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
      productName: customer.productName,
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

  private getUseLicenseV4(isLicenseV4Enabled: boolean) {
    switch (this.env.useLicenseV4) {
      case LicenseV4Using.Off:
        return false;
      case LicenseV4Using.On:
        return isLicenseV4Enabled;
      case LicenseV4Using.Always:
        return true;
      default:
        return false;
    }
  }

  private getVersionedLicenseBaseURI(isLicenseV4Enabled: boolean) {
    return this.getUseLicenseV4(isLicenseV4Enabled) ? `${this.licenseBaseURI}/v4` : `${this.licenseBaseURI}/v3`;
  }
}
