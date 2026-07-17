import { Injectable, Inject } from '@angular/core';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { HttpClient } from '@angular/common/http';
import { Terms } from '../models/terms.model';
import { Observable } from 'rxjs';
import { AcceptedTerms } from '../models/accepted-terms.model';
import {
  TERMS_CONFIG_COMMON_TAG,
  TERMS_OF_SERVICE_BASE_URI,
} from '@hcworkspace/shared/platform/terms-of-service/tokens';

@Injectable({ providedIn: 'root' })
export class TermsService {
  constructor(
    @Inject(TERMS_OF_SERVICE_BASE_URI) private termsOfServiceURI,
    @Inject(TERMS_CONFIG_COMMON_TAG) private termsCommonTag,
    private httpClient: HttpClient
  ) {}

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  getTermsOfService(sku: string, getByTag: boolean): Observable<Terms> {
    const language = this._getBrowserCultureLang();
    let termsIdentifier = sku;
    if (getByTag) {
      termsIdentifier = this.termsCommonTag;
    }
    return this.httpClient.get<Terms>(this.termsOfServiceURI + '/terms/' + termsIdentifier + '/' + language);
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms): Observable<any> {
    return this.httpClient.put<any>(this.termsOfServiceURI + '/terms/accepted', acceptedTerms);
  }

  getAcceptanceTermsStatus(sku: string, getByTag: boolean): Observable<boolean> {
    let url = `${this.termsOfServiceURI}/terms/status/${sku}`;
    if (getByTag) {
      url = `${url}/${this.termsCommonTag}`;
    }
    return this.httpClient.get<boolean>(url);
  }
}
