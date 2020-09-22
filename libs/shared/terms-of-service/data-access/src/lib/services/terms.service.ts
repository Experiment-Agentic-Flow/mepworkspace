import { Injectable, Inject } from '@angular/core';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { HttpClient } from '@angular/common/http';
import { Terms } from '../models/terms.model';
import { Observable } from 'rxjs';
import { TermsConfig } from '../config/termsConfig';
import { map } from 'rxjs/operators';
import { AcceptedTerms } from '../models/accepted-terms.model';

@Injectable({ providedIn: 'root' })
export class TermsService {
  readonly blobType = "blob";
  constructor(@Inject(TermsConfig) private config: TermsConfig, private httpClient: HttpClient) {}

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  headers = { headers: { 'No-Toast-On-Error' : 'true' }} ;

  getTermsOfService(sku: string): Observable<Terms> {
    const language = this._getBrowserCultureLang();
    return this.httpClient.get<Terms>(this.config.termsURI + '/terms/' + sku + '/' + language, this.headers);
  }

  acceptTermsOfService(acceptedTerms: AcceptedTerms): Observable<any> {
    return this.httpClient.put<any>(this.config.termsURI + '/terms/accepted', acceptedTerms, this.headers);
  }

  openTerms(url: string){

    return this.httpClient.get(url, {
      responseType: this.blobType
    }).pipe(map(
      (res) => {
        return new Blob([res], { type: 'application/pdf' });
      })
    );
  }
}
