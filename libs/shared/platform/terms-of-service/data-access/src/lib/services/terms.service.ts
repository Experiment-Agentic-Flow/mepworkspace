import { Injectable, Inject } from '@angular/core';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { HttpClient } from '@angular/common/http';
import { Terms } from '../models/terms.model';
import { Observable } from 'rxjs';
import { TermsConfig } from '../config/termsConfig';
import { AcceptedTerms } from '../models/accepted-terms.model';
import { DistributorConfig } from "@hcworkspace/shared/content/distributor/management/data-access";

@Injectable({ providedIn: 'root' })
export class TermsService {
  constructor(
      @Inject(TermsConfig) private config: TermsConfig,
      private distributorConfig: DistributorConfig,
      private httpClient: HttpClient
  ) {}

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  getTermsOfService(sku: string, getByTag: boolean): Observable<Terms> {
    const language = this._getBrowserCultureLang();
    let termsIdentifier = sku;
    if (getByTag) {
      termsIdentifier = this.config.termsCommonTag;
    }
    return this.httpClient.get<Terms>(this.config.termsURI + '/terms/' + termsIdentifier + '/' + language);
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms): Observable<any> {
    return this.httpClient.put<any>(this.config.termsURI + '/terms/accepted', acceptedTerms);
  }

  initializeCustomerId() {
    const url = `${this.distributorConfig.distributorURI}/v1/initialSetup`;
    return this.httpClient.put(url, {});
  }

  getAcceptanceTermsStatus(sku: string, getByTag: boolean): Observable<boolean> {
    let url = `${this.config.termsURI}/terms/status/${sku}`;
    if (getByTag) {
      url = `${url}/${this.config.termsCommonTag}`;
    }
    return this.httpClient.get<boolean>(url);
  }
}
