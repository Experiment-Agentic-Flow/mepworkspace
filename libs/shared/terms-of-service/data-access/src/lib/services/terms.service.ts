import { Injectable, Inject } from '@angular/core';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { HttpClient } from '@angular/common/http';
import { Terms } from '../models/terms.model';
import { Observable } from 'rxjs';
import { TermsConfig } from '../config/termsConfig';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TermsService {
  readonly blobType = "blob";
  constructor(@Inject(TermsConfig) private config: TermsConfig, private httpClient: HttpClient) {}

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  getTermsOfService(sku: string): Observable<Terms> {
    const language = this._getBrowserCultureLang();
    return this.httpClient.get<Terms>(this.config.termsURI + '/terms/' + sku + '/' + language);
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
